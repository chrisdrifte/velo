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
echo "• Initialize: Elasticsearch, GrowthBook, Plausible, Sentry"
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

# --- Ensure custom Docker network exists (idempotent) --------------------------
echo "ℹ️  Creating external networks"
docker network inspect "$NETWORK_NAME" >/dev/null 2>&1 || docker network create "$NETWORK_NAME" >/dev/null 2>&1 || true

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

# --- Build + Lint --------------------------------------------------------------
echo "ℹ️  Building apps"
"$NX" run-many --parallel=3 -t lint
"$NX" run-many --parallel=3 -t build


# --- Docker: only do what’s needed --------------------------------------------
if $HAS_COMPOSE_CONTAINERS || $HAS_PROJECT_NETWORKS || $HAS_PROJECT_VOLUMES; then
  echo "ℹ️  Resetting docker"
  DOWN_ARGS="--remove-orphans"
  $HAS_PROJECT_VOLUMES && DOWN_ARGS="-v $DOWN_ARGS"
  docker compose down $DOWN_ARGS || true
fi

# --- Docker build + migrations -------------------------------------------------
echo "ℹ️  Initializing main project"
docker compose --env-file .env build --no-cache
docker compose --env-file .env up --force-recreate --abort-on-container-exit db-migrate

# --- Additional service init scripts ------------------------------------------
echo "ℹ️  Initializing vendor projects"
for s in elasticsearch-init.sh growthbook-init.sh plausible-init.sh sentry-init.sh; do
  if [ -f "./scripts/$s" ]; then
    echo "🔧 Running $s…"
    bash "./scripts/$s"
  else
    echo "ℹ️  ./scripts/$s not found; skipping."
  fi
done

# --- Dev containers + QA + run -------------------------------------------------
echo "ℹ️  Checking everything works"
npm run qa
npm run e2e
echo "🚀 Starting dev…"
npm run dev
