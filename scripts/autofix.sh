#!/bin/bash

set -e

REQUIRED_NODE_MAJOR=20
REQUIRED_DOCKER_MAJOR=28

# Extract actual versions
NODE_VERSION=$(node -v | sed 's/^v\([0-9]*\).*/\1/')
DOCKER_VERSION=$(docker --version | sed -E 's/.*version ([0-9]+)\..*/\1/')

if [ "$NODE_VERSION" -ne "$REQUIRED_NODE_MAJOR" ]; then
  echo "❌ Velo requires Node.js v$REQUIRED_NODE_MAJOR (you have v$NODE_VERSION)"
  exit 0
fi

if [ "$DOCKER_VERSION" -ne "$REQUIRED_DOCKER_MAJOR" ]; then
  echo "❌ Velo requires Docker v$REQUIRED_DOCKER_MAJOR (you have v$DOCKER_VERSION)"
  exit 0
fi

SKIP_CONFIRMATION=false
for arg in "$@"; do
  if [[ "$arg" == "--yes" || "$arg" == "-y" ]]; then
    SKIP_CONFIRMATION=true
  fi
done

if [ "$SKIP_CONFIRMATION" = false ]; then
  echo "⚠️  WARNING: This script will:"
  echo "  - Stash your current changes"
  echo "  - Delete ignored files"
  echo "  - Destroy local Docker volumes"
  echo "  - Rebuild all services from scratch"
  echo
  read -p "Are you sure you want to continue? (y/N): " confirm

  if [[ "$confirm" != "y" ]]; then
    echo "❌ Aborted."
    exit 1
  fi
fi

# check if sudo is available and cache the credentials early
if sudo -v; then
  echo "🔐 Sudo credentials accepted."
else
  echo "❌ Unable to obtain sudo credentials."
  exit 1
fi

cd "$(dirname "$0")/.."

# clear docker state
docker compose down -v --remove-orphans
docker buildx prune -af --filter type=exec.cachemount

# ensure correct file ownership
sudo chown -R $(id -u):$(id -g) .

# reset repo to known probably working state
git stash -u
git switch main
git pull
git clean -Xfd

# install safe deps - or fix if out of sync
if ! npm ci; then
  npm i
fi

# reset nx to probably working state
./node_modules/.bin/nx reset
./node_modules/.bin/nx g @nx/js:typescript-sync --yes
./node_modules/.bin/nx format --fix

# ensure generated files are fresh
./node_modules/.bin/nx run-many --parallel=3 -t build # must come before linting
./scripts/cleanup.sh # remove build artifacts

./node_modules/.bin/nx run-many --parallel=3 -t lint -- --fix

# restore networks
docker network inspect plausible_net >/dev/null 2>&1 || docker network create plausible_net >/dev/null 2>&1
docker network inspect sentry_net >/dev/null 2>&1 || docker network create sentry_net >/dev/null 2>&1

# restore database
docker compose build --no-cache
docker compose up --force-recreate --abort-on-container-exit db-migrate

# build dev containers
npm run dev:build
exit_code=$?

# log success
if [ $exit_code -eq 0 ]; then
  echo "✅ Success!"
  echo "You can check everything works with npm run qa"
fi