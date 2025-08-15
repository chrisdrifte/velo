#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"           # e.g. cms, cms-api, storefront, storefront-worker
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker
PORT="${PORT:-3000}"                    # HTTP port for your app (what Nest/Vite uses)
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"            # optional extra flags per service

# Debugging flags
INSPECT="${INSPECT:-false}"             # set INSPECT=true per-service if you want a debugger
INSPECT_PORT="${INSPECT_PORT:-9229}"    # binds only when INSPECT=true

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

setup_nx_env() {
  # Default OFF globally, services can enable it. Namespace dirs by APP to avoid collisions.
  : "${NX_DAEMON:=false}"
  export NX_DAEMON

  export NX_DAEMON_SOCKET_DIR="${NX_DAEMON_SOCKET_DIR:-/workspace/.nx/${APP}/daemon}"
  export NX_WORKSPACE_DATA_DIRECTORY="${NX_WORKSPACE_DATA_DIRECTORY:-/workspace/.nx/${APP}/workspace-data}"
  mkdir -p "$NX_DAEMON_SOCKET_DIR" "$NX_WORKSPACE_DATA_DIRECTORY"

  log "NX_DAEMON=${NX_DAEMON}"
  log "NX_DAEMON_SOCKET_DIR=${NX_DAEMON_SOCKET_DIR}"
  log "NX_WORKSPACE_DATA_DIRECTORY=${NX_WORKSPACE_DATA_DIRECTORY}"
}

run_dev() {
  case "$TYPE" in
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    nest)
      if [ "${INSPECT}" = "true" ]; then
        exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --watch --inspect --port=${INSPECT_PORT} ${EXTRA_ARGS}"
      else
        exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --watch --inspect=false ${EXTRA_ARGS}"
      fi
      ;;
    worker)
      if [ "${INSPECT}" = "true" ]; then
        exec bash -lc "npx nx run ${APP}:serve --verbose --watch --inspect --port=${INSPECT_PORT} ${EXTRA_ARGS}"
      else
        exec bash -lc "npx nx run ${APP}:serve --verbose --watch --inspect=false ${EXTRA_ARGS}"
      fi
      ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

main() {
  log "APP=${APP} TYPE=${TYPE} PORT=${PORT} (dev mode)"
  ensure_deps
  setup_nx_env
  forward_signals
  run_dev
}

main "$@"
