#!/usr/bin/env bash
# Init script — sets up and starts the dev environment (first-run friendly)

set -euo pipefail

REQUIRED_NODE_MAJOR=22
REQUIRED_DOCKER_MAJOR=28
NX="./node_modules/.bin/nx"

# --- Version checks ------------------------------------------------------------
NODE_VERSION=$(node -v | sed 's/^v\([0-9]*\).*/\1/')
DOCKER_VERSION=$(docker --version | sed -E 's/.*version ([0-9]+)\..*/\1/')
if [ "$NODE_VERSION" -ne "$REQUIRED_NODE_MAJOR" ]; then
  echo "❌ Requires Node.js v$REQUIRED_NODE_MAJOR (you have v$NODE_VERSION)"; exit 1
fi
if [ "$DOCKER_VERSION" -ne "$REQUIRED_DOCKER_MAJOR" ]; then
  echo "❌ Requires Docker v$REQUIRED_DOCKER_MAJOR (you have v$DOCKER_VERSION)"; exit 1
fi

# --- Move to repo root first ---------------------------------------------------
cd "$(dirname "$0")/.."


# --- Decide project name once (prefer .env; ignore inherited env) -------------
PROJECT_NAME="velo"
export COMPOSE_PROJECT_NAME="$PROJECT_NAME"

# --- Compose wrapper to guarantee consistency ---------------------------------
compose() {
  if [ -f .env.dev.local ]; then
    docker compose --project-name "$PROJECT_NAME" --env-file .env.dev.local "$@"
  else
    docker compose --project-name "$PROJECT_NAME" "$@"
  fi
}

# --- Detect what will actually happen -----------------------------------------
# Git state
HAS_CHANGES=false
HAS_IGNORED=false
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  [ -n "$(git status --porcelain)" ] && HAS_CHANGES=true
  [ -n "$(git clean -Xdn 2>/dev/null || true)" ] && HAS_IGNORED=true
fi

# Docker state for THIS project (label-based, no name heuristics)
HAS_COMPOSE_CONTAINERS=false
[ -n "$(compose ps -q 2>/dev/null || true)" ] && HAS_COMPOSE_CONTAINERS=true

HAS_PROJECT_NETWORKS=false
docker network ls --filter "label=com.docker.compose.project=$PROJECT_NAME" -q | grep -q . && HAS_PROJECT_NETWORKS=true

HAS_PROJECT_VOLUMES=false
docker volume ls --filter "label=com.docker.compose.project=$PROJECT_NAME" -q | grep -q . && HAS_PROJECT_VOLUMES=true

# Preview
echo "This will set up and start your local environment."
if $HAS_CHANGES; then echo "⚠️  Will stash your current changes"; fi
if $HAS_IGNORED; then echo "⚠️  Will delete ignored files"; fi
if $HAS_COMPOSE_CONTAINERS || $HAS_PROJECT_NETWORKS; then
  echo "⚠️  Will stop containers and remove project networks"
fi
if $HAS_PROJECT_VOLUMES; then
  echo "⚠️  Will remove project volumes"
fi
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
if [ "$USE_SUDO" = true ]; then
  echo "ℹ️  Setting permissions with sudo"
  sudo chown -R "$(id -u):$(id -g)" .
fi

echo "ℹ️  Making scripts executable"
chmod +x docker/start.sh || true
chmod +x docker/db-migrate-entry.sh || true
chmod +x scripts/ci.sh || true

# --- Git: only do what’s needed -----------------------------------------------
if $HAS_CHANGES; then git stash -u -m "init-script auto-stash $(date -Iseconds)" || true; fi

# Optionally switch to main
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")"
  if [ -n "$CURRENT_BRANCH" ] && [ "$CURRENT_BRANCH" != "main" ]; then
    echo
    read -r -p "Switch from '$CURRENT_BRANCH' to 'main'? (y/N): " switch_branch
    if [ "${switch_branch:-}" = "y" ]; then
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

if $HAS_IGNORED; then
  ENV_DEV_LOCAL=""  

  if [ -f .env.dev.local ]; then
    ENV_DEV_LOCAL="$(mktemp -t env.dev.local.bak.XXXXXXXX)" || ENV_DEV_LOCAL=""
    if [ -n "$ENV_DEV_LOCAL" ]; then
      cp -f .env.dev.local "$ENV_DEV_LOCAL"
    fi
  fi

  ENV_PROD_LOCAL=""  

    if [ -f .env.production.local ]; then
    ENV_PROD_LOCAL="$(mktemp -t env.production.local.bak.XXXXXXXX)" || ENV_PROD_LOCAL=""
    if [ -n "$ENV_PROD_LOCAL" ]; then
      cp -f .env.production.local "$ENV_PROD_LOCAL"
    fi
  fi

  git clean -Xfd

  if [ ! -f .env.dev.local ] && [ -n "${ENV_DEV_LOCAL:-}" ]; then
    cp -f "$ENV_DEV_LOCAL" .env.dev.local
    echo "Restored .env.dev.local"
  fi

  [ -n "${ENV_DEV_LOCAL:-}" ] && rm -f "$ENV_DEV_LOCAL"


  if [ ! -f .env.production.local ] && [ -n "${ENV_PROD_LOCAL:-}" ]; then
    cp -f "$ENV_PROD_LOCAL" .env.production.local
    echo "Restored .env.production.local"
  fi

  [ -n "${ENV_PROD_LOCAL:-}" ] && rm -f "$ENV_PROD_LOCAL"
fi

# --- Dependencies & workspace --------------------------------------------------
echo "ℹ️  Installing deps"
npm ci || npm i

npx playwright install

echo "ℹ️  Running sync"
"$NX" reset
npm run sync

# --- Docker: reset only if needed ---------------------------------------------
if $HAS_COMPOSE_CONTAINERS || $HAS_PROJECT_NETWORKS || $HAS_PROJECT_VOLUMES; then
  echo "ℹ️  Resetting docker"
  down_args=(--remove-orphans)
  $HAS_PROJECT_VOLUMES && down_args=(-v "${down_args[@]}")
  compose down "${down_args[@]}" || true
fi

# --- Ensure external network exists (idempotent) -------------------------------
echo "ℹ️  Creating external networks"
docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring >/dev/null 2>&1 || true

# --- Docker build + migrations -------------------------------------------------
echo "ℹ️  Initializing main project"
compose build --no-cache
compose up --force-recreate --abort-on-container-exit db-migrate

# --- Dev containers + QA + run -------------------------------------------------
echo "ℹ️  Checking everything works"
npm run qa
echo "🚀 Starting dev…"
compose --profile infra --profile tools --profile dev --profile docs up -d --remove-orphans --force-recreate

# ---- Wait only on the URLs you care about ------------------------------------
WAIT_ENV_VARS=(
  TRAEFIK_DASHBOARD_URL_PUBLIC
  POSTGRES_DASHBOARD_URL_PUBLIC
  RABBITMQ_DASHBOARD_URL_PUBLIC
  REDIS_DASHBOARD_URL_PUBLIC
  CMS_API_URL_PUBLIC
  PIM_API_URL_PUBLIC
  STOREFRONT_API_URL_PUBLIC
  CMS_URL_PUBLIC
  PIM_URL_PUBLIC
  STOREFRONT_URL_PUBLIC
  DAM_URL_PUBLIC
  DAM_API_URL_PUBLIC
  DOCS_URL_PUBLIC
)

URL_WAIT_TIMEOUT="${URL_WAIT_TIMEOUT:-300}"  # seconds
POLL_INTERVAL="${POLL_INTERVAL:-2}"          # seconds

# Load .env so those vars are exported for the wait loop
if [ -f .env.dev.local ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env.dev.local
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
    local code
    code="$(curl -s -o /dev/null -m 3 -w '%{http_code}' "$url" || echo 000)"
    if [[ "$code" =~ ^(2|3)[0-9][0-9]$ ]]; then
      printf "\r\033[K✅ %s is up: %s\n" "$key" "$url"
      return 0
    fi
    if (( SECONDS >= deadline )); then
      printf "\r\033[K❌ Timed out waiting for %s (%s)\n" "$key" "$url"
      return 1
    fi
    i=$(((i+1)%4))
    printf "\r\033[K⏳ Waiting for %s … %s (HTTP %s, %ds)" \
      "$url" "${spin:$i:1}" "$code" "$((SECONDS-start))"
    sleep "${POLL_INTERVAL:-2}"
  done
}

failures=0
for var in "${WAIT_ENV_VARS[@]}"; do
  val="${!var-}"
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
compose logs -f
