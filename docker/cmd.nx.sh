#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"         # cms | cms-api | storefront | storefront-worker
TYPE="${TYPE:?TYPE is required}"      # csr | nest | ssr | worker
PORT="${PORT:-3000}"
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"

# Behavior toggles
RESET_NX="${RESET_NX:-true}"          # run `nx reset` before starting
USE_DAEMON="${USE_DAEMON:-false}"     # Nx daemon off by default in containers
WORKSPACE="${WORKSPACE:-/workspace}"  # host bind root

# inspector
INSPECT="${INSPECT:-false}"           # false | true | brk
INSPECT_PORT="${INSPECT_PORT:-9229}"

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

nx_inspect_flag() {
  case "${INSPECT}" in
    true|TRUE|True|yes|on)     echo "--inspect" ;;
    brk|BRK|break|inspect-brk) echo "--inspect-brk" ;;
    *)                         echo "--inspect=false" ;;
  esac
}

# Pick a writable base for Nx state and FORCE all Nx dirs to it.
prepare_nx_state() {
  export NX_DAEMON="${USE_DAEMON}"

  # Clear any stale values from the environment
  unset NX_DAEMON_SOCKET_DIR NX_WORKSPACE_DATA_DIRECTORY NX_CACHE_DIRECTORY NX_BASE || true

  local candidates=(
    "$WORKSPACE/.nx/${APP}"
    "/home/node/.nx/${APP}"
    "/tmp/nx/${APP}"
  )

  local base=""
  for b in "${candidates[@]}"; do
    mkdir -p "${b}/daemon" "${b}/workspace-data" "${b}/cache" 2>/dev/null || true
    chmod -R 0777 "${b}" 2>/dev/null || true
    if [ -w "${b}" ] && mkdir -p "${b}/daemon" "${b}/workspace-data" "${b}/cache" 2>/dev/null; then
      base="$b"
      break
    fi
  done

  if [ -z "${base}" ]; then
    log "ERROR: no writable Nx directory candidates (${candidates[*]})."; exit 13
  fi

  # FORCE the dirs to the chosen base (no fallbacks)
  export NX_DAEMON_SOCKET_DIR="${base}/daemon"
  export NX_WORKSPACE_DATA_DIRECTORY="${base}/workspace-data"
  export NX_CACHE_DIRECTORY="${base}/cache"

  log "NX dirs → base=${base}"
  log "  NX_DAEMON=${NX_DAEMON}"
  log "  NX_DAEMON_SOCKET_DIR=${NX_DAEMON_SOCKET_DIR}"
  log "  NX_WORKSPACE_DATA_DIRECTORY=${NX_WORKSPACE_DATA_DIRECTORY}"
  log "  NX_CACHE_DIRECTORY=${NX_CACHE_DIRECTORY}"
}

nuke_nx_state() {
  log "Resetting Nx state…"
  npx nx reset || true
  rm -rf "${WORKSPACE}/.nx/${APP}" 2>/dev/null || true
  rm -rf "${WORKSPACE}/node_modules/.cache/nx" 2>/dev/null || true
  rm -rf "${NX_CACHE_DIRECTORY}" 2>/dev/null || true
  rm -f  "${NX_DAEMON_SOCKET_DIR}/nx-daemon.sock" 2>/dev/null || true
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
  umask 0002
  ensure_deps
  prepare_nx_state
  if [ "${RESET_NX}" = "true" ]; then nuke_nx_state; fi
  forward_signals
  run_dev
}

main "$@"
