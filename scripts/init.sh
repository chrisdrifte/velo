#!/usr/bin/env bash
# Init script — sets up and starts the dev environment (first-run friendly)

set -euo pipefail

REQUIRED_NODE_MAJOR=20
REQUIRED_DOCKER_MAJOR=28
NETWORK_NAME="monitoring"
NX="./node_modules/.bin/nx"

# --- Version checks ------------------------------------------------------------
NODE_VERSION=$(node -v | sed 's/^v\([0-9]*\).*/\1/')
DOCKER_VERSION=$(docker --version | sed -E 's/.*version ([0-9]+)\..*/\1/')
if [ "$NODE_VERSION" -ne "$REQUIRED_NODE_MAJOR" ]; then
  echo "❌ Velo requires Node.js v$REQUIRED_NODE_MAJOR (you have v$NODE_VERSION)"; exit 1
fi
if [ "$DOCKER_VERSION" -ne "$REQUIRED_DOCKER_MAJOR" ]; then
  echo "❌ Velo requires Docker v$REQUIRED_DOCKER_MAJOR (you have v$DOCKER_VERSION)"; exit 1
fi

# --- Move to repo root ---------------------------------------------------------
cd "$(dirname "$0")/.."

# --- Detect what will actually happen -----------------------------------------
# Git state
HAS_CHANGES=false
HAS_IGNORED=false
git rev-parse --is-inside-work-tree >/dev/null 2>&1 && {
  [ -n "$(git status --porcelain)" ] && HAS_CHANGES=true
  # Dry-run ignored clean; any output means there are ignored files to delete
  [ -n "$(git clean -Xdn 2>/dev/null || true)" ] && HAS_IGNORED=true
}

# Docker state (for this project)
PROJECT_NAME="${COMPOSE_PROJECT_NAME:-$(basename "$PWD")}"
HAS_COMPOSE_CONTAINERS=false
[ -n "$(docker compose ps -q 2>/dev/null || true)" ] && HAS_COMPOSE_CONTAINERS=true
HAS_PROJECT_NETWORKS=false
[ -n "$(docker network ls --format '{{.Name}}' | grep -E "^${PROJECT_NAME}_" || true)" ] && HAS_PROJECT_NETWORKS=true
HAS_PROJECT_VOLUMES=false
# Heuristic: named volumes are usually "${PROJECT}_${VOLUME}"
[ -n "$(docker volume ls --format '{{.Name}}' | grep -E "^${PROJECT_NAME}_" || true)" ] && HAS_PROJECT_VOLUMES=true

# Compose the preview (only show things that will happen)
echo "This will set up and start your local environment."
ANY_WARN=false
if $HAS_CHANGES; then echo "⚠️  Will stash your current changes"; ANY_WARN=true; fi
if $HAS_IGNORED; then echo "⚠️  Will delete ignored files"; ANY_WARN=true; fi
if $HAS_COMPOSE_CONTAINERS || $HAS_PROJECT_NETWORKS; then
  echo "⚠️  Will stop containers and remove project networks"; ANY_WARN=true
fi
if $HAS_PROJECT_VOLUMES; then
  echo "⚠️  Will remove project volumes"; ANY_WARN=true
fi

# Always happens (non-destructive)
echo "• Build Docker images (no cache)"
echo "• Run DB migrations"
echo "• Start dev server"

echo
read -r -p "Continue? (y/N): " confirm
[ "${confirm:-}" = "y" ] || { echo "❌ Aborted."; exit 1; }

# --- Optional sudo for ownership fixes ----------------------------------------
USE_SUDO=false
echo
echo "Some steps may use sudo to fix repo file ownership (avoids permission issues in Docker/Nx)."
read -r -p "Provide sudo for those steps? (y/N): " use_sudo
if [ "${use_sudo:-}" = "y" ]; then
  if sudo -v; then
    USE_SUDO=true
    echo "🔐 Sudo enabled for ownership fixes."
  else
    echo "⚠️  Couldn't obtain sudo; continuing without it."
  fi
else
  echo "ℹ️  Skipping sudo-only steps."
fi

# --- Ownership fix (optional) --------------------------------------------------
echo "ℹ️  Setting permissions"

if [ "$USE_SUDO" = true ]; then
  sudo chown -R "$(id -u):$(id -g)" .
fi
chmod +x docker/start.sh || true
chmod +x docker/db-migrate-entry.sh || true

# --- Git: only do what’s needed -----------------------------------------------
if $HAS_CHANGES; then git stash -u -m "init-script auto-stash $(date -Iseconds)" || true; fi

# 🔸 Ask before switching branches
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")"
  if [ -n "$CURRENT_BRANCH" ] && [ "$CURRENT_BRANCH" != "main" ]; then
    echo
    read -r -p "Switch from '$CURRENT_BRANCH' to 'main'? (y/N): " switch_branch
    if [ "${switch_branch:-}" = "y" ]; then
      # Ensure 'main' exists locally; otherwise track origin/main
      if git show-ref --verify --quiet refs/heads/main; then
        git switch -q main || git checkout -q main || true
      else
        git fetch origin main || true
        git switch -q -c main --track origin/main 2>/dev/null || git checkout -q -t origin/main || true
      fi
    else
      echo "ℹ️  Staying on '$CURRENT_BRANCH'."
    fi
  fi
fi

git pull --ff-only || true
if $HAS_IGNORED; then git clean -Xfd; fi

# --- Prepare .env --------------------------------------------------------------
if [ -f "template.env" ] && [ ! -f ".env" ]; then
  cp template.env .env
  echo "📝 Created .env from template.env"
fi

# --- Dependencies & workspace --------------------------------------------------
echo "ℹ️  Installing deps"
npm ci || npm i

echo "ℹ️  Running nx sync"
"$NX" reset
"$NX" sync --yes

# --- Docker: only do what’s needed --------------------------------------------
if $HAS_COMPOSE_CONTAINERS || $HAS_PROJECT_NETWORKS || $HAS_PROJECT_VOLUMES; then
  echo "ℹ️  Resetting docker"
  DOWN_ARGS="--remove-orphans"
  $HAS_PROJECT_VOLUMES && DOWN_ARGS="-v $DOWN_ARGS"
  docker compose down $DOWN_ARGS || true
fi

# --- Ensure custom Docker network exists (idempotent) --------------------------
echo "ℹ️  Creating external networks"
docker network inspect "$NETWORK_NAME" >/dev/null 2>&1 || docker network create "$NETWORK_NAME" >/dev/null 2>&1 || true

# --- Docker build + migrations -------------------------------------------------
echo "ℹ️  Initializing main project"
docker compose --env-file .env build --no-cache
docker compose --env-file .env up --force-recreate --abort-on-container-exit db-migrate

# --- Dev containers + QA + run -------------------------------------------------
echo "ℹ️  Checking everything works"
npm run qa
echo "🚀 Starting dev…"
docker compose --env-file .env --profile infra --profile tools --profile dev --profile nest --profile csr --profile ssr up -d

# ---- Wait only on the URLs you care about ------------------------------------
WAIT_ENV_VARS=(
  TRAEFIK_DASHBOARD_URL
  POSTGRES_DASHBOARD_URL
  RABBITMQ_DASHBOARD_URL
  REDIS_DASHBOARD_URL
  DOCS_URL_PUBLIC
  CMS_URL_PUBLIC
  CMS_API_URL_PUBLIC
  PIM_URL_PUBLIC
  PIM_API_URL_PUBLIC
  STOREFRONT_URL_PUBLIC
  STOREFRONT_API_URL_PUBLIC
)

URL_WAIT_TIMEOUT="${URL_WAIT_TIMEOUT:-300}"  # seconds
POLL_INTERVAL="${POLL_INTERVAL:-2}"          # seconds

# Load .env so the variables above are available in this shell
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

wait_http() {
  local url="$1" key="$2"
  local start=$SECONDS
  local deadline=$((start + URL_WAIT_TIMEOUT))
  local spin='-\|/'
  local i=0

  printf "⏳ Waiting for %s … " "$key"
  while :; do
    # Quiet probe: no stderr logs; print only the HTTP code to stdout.
    # If curl itself fails (DNS/conn timeout), we treat it as 000.
    local code
    code="$(curl -s -o /dev/null -m 3 -w '%{http_code}' "$url" || echo 000)"

    # ready on 2xx/3xx (tweak this if you want to consider 404 as 'alive')
    if [[ "$code" =~ ^(2|3)[0-9][0-9]$ ]]; then
      printf "\r\033[K✅ %s is up: %s\n" "$key" "$url"
      return 0
    fi

    if (( SECONDS >= deadline )); then
      printf "\r\033[K❌ Timed out waiting for %s (%s)\n" "$key" "$url"
      return 1
    fi

    # spinner + brief status on one updating line
    i=$(((i+1)%4))
    printf "\r\033[K⏳ Waiting for %s … %s (HTTP %s, %ds)" \
      "$key" "${spin:$i:1}" "$code" "$((SECONDS-start))"
    sleep "${POLL_INTERVAL:-2}"
  done
}

failures=0
for var in "${WAIT_ENV_VARS[@]}"; do
  val="${!var-}"  # safe with `set -u`
  if [[ -z "$val" ]]; then
    echo "↷ Skipping $var (unset or empty in .env)"
    continue
  fi
  if [[ "$val" =~ ^https?:// ]]; then
    wait_http "$val" "$var" || failures=$((failures+1))
  else
    echo "↷ $var is not an http(s) URL ($val) — skipping check"
  fi
done

if (( failures == 0 )); then
  echo "🎉 All URLs are reachable."
else
  echo "⚠️  Some URLs didn’t respond before timeout; proceeding."
fi

# Always open DOCS_URL_PUBLIC
OPEN_URL="${DOCS_URL_PUBLIC:-}"
if [[ -n "$OPEN_URL" ]]; then
  echo "🌐 Opening $OPEN_URL ..."
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$OPEN_URL" >/dev/null 2>&1 || true
  elif command -v open >/dev/null 2>&1; then
    open "$OPEN_URL" >/dev/null 2>&1 || true
  elif command -v cmd.exe >/dev/null 2>&1; then
    cmd.exe /c start "" "$OPEN_URL" >/dev/null 2>&1 || true
  elif command -v powershell.exe >/dev/null 2>&1; then
    powershell.exe -NoProfile -Command "Start-Process '$OPEN_URL'" >/dev/null 2>&1 || true
  else
    echo "ℹ️  No known opener found (xdg-open/open)."
  fi
else
  echo "ℹ️  DOCS_URL_PUBLIC is not set; nothing to open."
fi

echo "📝 Streaming logs (Ctrl+C to stop)…"
docker compose --env-file .env logs -f

