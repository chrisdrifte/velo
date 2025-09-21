#!/usr/bin/env bash

set -Eeuo pipefail

# --- Config (override via env) ---
DEV_ENV_FILE="${DEV_ENV_FILE:-.env.dev.local}"
PROD_ENV_FILE="${PROD_ENV_FILE:-.env.production.local}"
COMPOSE_PROFILES="${COMPOSE_PROFILES:-infra,ci}"
PLAYWRIGHT_CONFIG="${PLAYWRIGHT_CONFIG:-apps/tests/playwright.config.ts}"
PLAYWRIGHT_GREP="${PLAYWRIGHT_GREP:-@smoke}"
BROWSERS="${BROWSERS:-chromium}"    

# Early error if the env file is missing
if [ ! -f "$DEV_ENV_FILE" ]; then
  echo "::error title=Missing dev env file::Could not find '$DEV_ENV_FILE' in $(pwd)" 1>&2
  exit 2
fi

if [ ! -f "$PROD_ENV_FILE" ]; then
  echo "::error title=Missing prod env file::Could not find '$PROD_ENV_FILE' in $(pwd)" 1>&2
  exit 2
fi

# --- Paths ---
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# --- Helpers ---
group()   { echo "::group::$1"; }
endgroup(){ echo "::endgroup::"; }

docker_compose() {
  local profiles=(${COMPOSE_PROFILES//,/ })
  local args=()
  for p in "${profiles[@]}"; do args+=("--profile" "$p"); done
  docker compose --env-file "$PROD_ENV_FILE" "${args[@]}" "$@"
}

on_error_local() {
  echo "Command failed. Showing docker logs (local only):"
  docker_compose logs --no-color || true
}

cleanup_local() {
  echo "Stopping docker stack (local only)..."
  docker_compose down -v || true
}

if [[ -z "${CI:-}" ]]; then
  trap 'ret=$?; if [[ $ret -ne 0 ]]; then on_error_local; fi; cleanup_local; exit $ret' EXIT
fi

group "Install deps"
npm ci
endgroup

group "Sync code"
NX_DAEMON=false NODE_ENV=production npm run sync
endgroup

group "Build libs"
NX_DAEMON=false NODE_ENV=production npx nx run-many -t build --projects="$(NX_DAEMON=false npx nx show projects --type=lib --withTarget=build --sep=,)" --parallel --verbose
endgroup

group "Start infra":
docker compose --env-file "$DEV_ENV_FILE" --profile infra up -d
endgroup

group "Set up docker (network + build)"
docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring
docker_compose build --parallel
endgroup

group "Install Playwright browsers"
if [[ "$BROWSERS" == "chromium" ]]; then
  npx playwright install --with-deps chromium
else
  npx playwright install --with-deps
fi
endgroup

group "Start docker stack"
docker_compose up -d --wait --wait-timeout 120 \
  cms pim storefront cms-api pim-api storefront-api storefront-worker dam dam-api
endgroup

group "Run Playwright E2E tests"
npx playwright test -c "$PLAYWRIGHT_CONFIG" --grep "$PLAYWRIGHT_GREP"
endgroup
