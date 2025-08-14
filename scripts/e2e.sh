#!/usr/bin/env sh
# POSIX-compatible e2e runner — prints URL statuses on failure,
# and brings containers down on success (unless E2E_SKIP_DOCKER is set).

set -eu
# pipefail is bash-only; enable it if available
( set -o pipefail ) >/dev/null 2>&1 || true

# --- config (override via env) ---
E2E_BASE_URL="${E2E_BASE_URL:-http://dev.shopvelo.io:3000}"
# Default project; override if yours differs (e.g. @velo/testautomation:e2e)
E2E_PROJECT="${E2E_PROJECT:-@velo/tests:e2e}"
E2E_WAIT_MS="${E2E_WAIT_MS:-120000}"
E2E_SKIP_DOCKER="${E2E_SKIP_DOCKER:-}"

# --- repo root ---
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(cd "$SCRIPT_DIR/.." && pwd)
cd "$REPO_ROOT"

URLS="
$E2E_BASE_URL/
$E2E_BASE_URL/cms
$E2E_BASE_URL/pim
$E2E_BASE_URL/cms-api
$E2E_BASE_URL/pim-api
$E2E_BASE_URL/storefront-api
"

log() { printf '\033[1;34m[ e2e ]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[ e2e ]\033[0m %s\n' "$*"; }
err() { printf '\033[1;31m[ e2e ]\033[0m %s\n' "$*"; }

PRINTED_STATUS=0

print_url_statuses() {
  echo
  err "Endpoint status summary:"
  printf '%-45s  %s\n' "URL" "STATUS"
  printf '%-45s  %s\n' "---------------------------------------------" "------"
  for u in $URLS; do
    code="$(curl -m 5 -sS -o /dev/null -w '%{http_code}' "$u" 2>/dev/null || true)"
    if [ -z "$code" ] || ! printf '%s' "$code" | grep -Eq '^[0-9]{3}$'; then
      errStr="$(curl -m 5 -sS -o /dev/null "$u" 2>&1 || true)"
      code="ERR"
      [ -n "$errStr" ] && code="ERR: $(printf '%s' "$errStr" | head -n1)"
    fi
    printf '%-45s  %s\n' "$u" "$code"
  done
  echo
}

cleanup_on_exit() {
  code=$?
  if [ $code -eq 0 ]; then
    # ✅ Success: bring containers down unless explicitly skipped
    if [ -z "$E2E_SKIP_DOCKER" ]; then
      log "All tests passed. Bringing containers down…"
      docker compose down -v || true
    fi
    exit 0
  fi

  # ❌ Failure: print statuses if not already printed, and show container state
  if [ "$PRINTED_STATUS" -ne 1 ]; then
    print_url_statuses
  fi
  err "Test run failed. Container status:"
  docker compose ps || true
  exit $code
}
trap cleanup_on_exit EXIT

if [ -z "$E2E_SKIP_DOCKER" ]; then
  log "Resetting containers…"
  docker compose down -v
  log "Starting containers…"
  docker compose up -d
else
  warn "E2E_SKIP_DOCKER=1 → skipping docker compose up/down"
fi

log "Will wait for these URLs:"
printf '%s\n' "$URLS" | sed 's/^/  • /'

log "Waiting for services to be ready (timeout: ${E2E_WAIT_MS}ms)…"
set +e
# Pass URLs as separate args (word-split is intentional here)
npx --yes wait-on -t "$E2E_WAIT_MS" $URLS
WAIT_CODE=$?
set -e

if [ $WAIT_CODE -ne 0 ]; then
  err "wait-on timed out or failed (code $WAIT_CODE)."
  PRINTED_STATUS=1
  print_url_statuses
  exit $WAIT_CODE
fi

log "All URLs reported ready by wait-on."

export NX_DAEMON=false
log "Running Nx target: $E2E_PROJECT"
# Forward any extra args (after --) to Vitest
if ! npx nx run "$E2E_PROJECT" -- "$@"; then
  # EXIT trap will handle failure logging
  exit 1
fi

log "E2E suite finished successfully."
