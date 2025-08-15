#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"           # e.g. cms, cms-api, storefront
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker
PORT="${PORT:-3000}"
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"            # optional extra flags per service

log() { printf "[cmd.nx] %s\n" "$*"; }

forward_signals() {
  trap '[[ -n "${child_pid:-}" ]] && kill -TERM "$child_pid" 2>/dev/null || true' TERM INT
}

ensure_deps() {
  if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null || true)" ]; then
    log "node_modules empty → npm ci"
    npm ci
  fi
}

# Dev-only runner: never builds. Compose prod images handle builds.
run_dev() {
  case "$TYPE" in
    # Vite/TanStack/SSR dev servers
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    # Nest/worker dev (ts-node or ts-node-dev under the hood)
    nest|worker)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} --watch ${EXTRA_ARGS}"
      ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

main() {
  log "APP=${APP} TYPE=${TYPE} PORT=${PORT} (dev mode)"
  ensure_deps
  forward_signals
  run_dev
}

main "$@"
