#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"           # e.g. cms, cms-api, storefront, storefront-worker
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker
PORT="${PORT:-3000}"                    # HTTP port for your app (Vite/Nest listen on this)
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"            # optional extra flags per service

# Debugging flags
# INSPECT can be: "false" (default), "true" (normal), or "brk" (break on start)
INSPECT="${INSPECT:-false}"
INSPECT_PORT="${INSPECT_PORT:-9229}"    # inspector port inside the container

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

# Namespace Nx daemon + data by APP to avoid cross-container lock contention
setup_nx_env() {
  : "${NX_DAEMON:=false}"
  export NX_DAEMON

  # If caller didn’t override, default to per-app directories:
  export NX_DAEMON_SOCKET_DIR="${NX_DAEMON_SOCKET_DIR:-/workspace/.nx/${APP}/daemon}"
  export NX_WORKSPACE_DATA_DIRECTORY="${NX_WORKSPACE_DATA_DIRECTORY:-/workspace/.nx/${APP}/workspace-data}"

  mkdir -p "$NX_DAEMON_SOCKET_DIR" "$NX_WORKSPACE_DATA_DIRECTORY"
  log "NX_DAEMON=${NX_DAEMON}"
  log "NX_DAEMON_SOCKET_DIR=${NX_DAEMON_SOCKET_DIR}"
  log "NX_WORKSPACE_DATA_DIRECTORY=${NX_WORKSPACE_DATA_DIRECTORY}"
}

nx_inspect_flag() {
  case "${INSPECT}" in
    true|TRUE|True|yes|on)         echo "--inspect" ;;
    brk|BRK|break|inspect-brk)     echo "--inspect=inspect-brk" ;;
    *)                             echo "--inspect=false" ;;
  esac
}

run_dev() {
  case "$TYPE" in
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    nest)
      INSPECT_FLAG="$(nx_inspect_flag)"
      if [ "${INSPECT_FLAG}" = "--inspect=false" ]; then
        exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --watch --inspect=false ${EXTRA_ARGS}"
      else
        exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --watch ${INSPECT_FLAG} --port=${INSPECT_PORT} ${EXTRA_ARGS}"
      fi
      ;;
    worker)
      INSPECT_FLAG="$(nx_inspect_flag)"
      if [ "${INSPECT_FLAG}" = "--inspect=false" ]; then
        exec bash -lc "npx nx run ${APP}:serve --verbose --watch --inspect=false ${EXTRA_ARGS}"
      else
        exec bash -lc "npx nx run ${APP}:serve --verbose --watch ${INSPECT_FLAG} --port=${INSPECT_PORT} ${EXTRA_ARGS}"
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
