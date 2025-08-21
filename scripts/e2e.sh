#!/usr/bin/env sh

set -eu
( set -o pipefail ) >/dev/null 2>&1 || true

PROJECT='@velo/tests:e2e'
URLS='
http://velo.localhost/
http://storefront-api.velo.localhost/
http://cms.velo.localhost
http://cms-api.velo.localhost
http://pim.velo.localhost
http://pim-api.velo.localhost
'
WAIT_MS=120000

log() {  printf '\033[1;34m[ e2e ]\033[0m %s\n' "$*"; }
err() {  printf '\033[1;31m[ e2e ]\033[0m %s\n' "$*"; }

# repo root (relative to this script)
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(cd "$SCRIPT_DIR/.." && pwd)
cd "$REPO_ROOT"

PRINTED_STATUS=0

print_url_statuses() {
  printf '\n'
  err "Endpoint status summary:"
  printf '%-60s  %s\n' "URL" "STATUS"
  printf '%-60s  %s\n' "------------------------------------------------------------" "------"
  # shellcheck disable=SC2086 # intentional word-splitting over $URLS
  for u in $URLS; do
    code="$(curl -m 5 -sS -o /dev/null -w '%{http_code}' "$u" 2>/dev/null || true)"
    if [ -z "$code" ] || ! printf '%s' "$code" | grep -Eq '^[0-9]{3}$'; then
      errStr="$(curl -m 5 -sS -o /dev/null "$u" 2>&1 || true)"
      code="ERR"
      [ -n "$errStr" ] && code="ERR: $(printf '%s' "$errStr" | head -n1)"
    fi
    printf '%-60s  %s\n' "$u" "$code"
  done
  printf '\n'
}

cleanup_on_exit() {
  code=$?
  if [ $code -eq 0 ]; then
    log "All tests passed. Bringing containers down…"
    docker compose down -v || true
    exit 0
  fi
  if [ "$PRINTED_STATUS" -ne 1 ]; then
    print_url_statuses
  fi
  err "Test run failed. Container status:"
  docker compose ps || true
  exit $code
}
trap cleanup_on_exit EXIT

log "Resetting containers…"
docker compose down -v || true
log "Starting containers…"
docker compose --env-file .env up -d

log "Will wait for these URLs:"
printf '%s\n' "$URLS" | sed 's/^/  • /'

log "Waiting for services to be ready (timeout: ${WAIT_MS}ms)…"
set +e
# Pass each URL as a separate arg (word-splitting intentional)
# shellcheck disable=SC2086
npx --yes wait-on -t "$WAIT_MS" $URLS
WAIT_CODE=$?
set -e

if [ $WAIT_CODE -ne 0 ]; then
  err "wait-on timed out or failed (code $WAIT_CODE)."
  PRINTED_STATUS=1
  print_url_statuses
  exit $WAIT_CODE
fi

log "All URLs reported ready by wait-on."

log "Running Nx target: $PROJECT"
# Forward any extra args (after --) to Vitest
if ! NX_DAEMON=false npx nx run "$PROJECT" -- "$@"; then
  exit 1  # EXIT trap handles logging/cleanup
fi

log "E2E suite finished successfully."
