#!/usr/bin/env bash
set -euo pipefail

# Required
APP="${APP:?APP is required}"           # e.g. cms | cms-api | storefront | storefront-worker
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker

# Common
PORT="${PORT:-3000}"
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"

# Dev niceties
INSPECT="${INSPECT:-false}"             # false | true | brk
INSPECT_PORT="${INSPECT_PORT:-9229}"
RESET_NX="${RESET_NX:-true}"           # rarely needed; default off

# --- Watch mode: read NO_WATCH_<APP> (cms -> NO_WATCH_CMS, cms-api -> NO_WATCH_CMS_API), or fallback to WATCH / NO_WATCH_DEFAULT
NO_WATCH_DEFAULT="${NO_WATCH_DEFAULT:-false}"

bool() {
  case "${1:-}" in 1|true|TRUE|yes|on|y) echo true ;; *) echo false ;; esac
}

resolve_no_watch() {
  local key="${APP^^}"; key="${key//[^A-Z0-9]/_}"
  local var="NO_WATCH_${key}"
  bool "${!var:-${WATCH:-${NO_WATCH_DEFAULT}}}"
}

NO_WATCH_MODE="$(resolve_no_watch)"

log() { printf "[start.sh] %s\n" "$*"; }

ensure_deps() {
  if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null || true)" ]; then
    log "node_modules empty → npm ci"
    npm ci
  fi

  if [ ! -x node_modules/.bin/docusaurus ]; then
    log "missing executable → npm ci"
    npm ci
  fi
}

nx_inspect_flag() {
  case "${INSPECT}" in
    true|TRUE|yes|on) echo "--inspect" ;;
    brk|BRK|break)    echo "--inspect-brk" ;;
    *)                echo "--inspect=false" ;;
  esac
}

# --- Nx state: per-app dirs, permissive perms; daemon only for Nest+watch
setup_nx_state() {
  umask 0002
  local base="/workspace/.nx/${APP}"
  mkdir -p "${base}/daemon" "${base}/workspace" "${base}/cache" 2>/dev/null || true
  if [ ! -w "${base}" ]; then
    base="/tmp/nx/${APP}"
    mkdir -p "${base}/daemon" "${base}/workspace" "${base}/cache"
  fi
  chmod -R 0777 "${base}" 2>/dev/null || true

  # Daemon is required for Nest in watch mode; otherwise keep it off.
  if [[ "$TYPE" == "nest" && "${NO_WATCH_MODE:-}" != "true" ]]; then
    export NX_DAEMON=true
  else
    export NX_DAEMON=false
  fi

  export NX_DAEMON_SOCKET_DIR="${base}/daemon"
  export NX_WORKSPACE_DATA_DIRECTORY="${base}/workspace"
  export NX_CACHE_DIRECTORY="${base}/cache"
}

nx_reset_if_requested() {
  if [ "${RESET_NX}" = "true" ]; then
    log "nx reset…"
    npx nx reset || true
  fi
}

# Try commands in order; exec the first that works.
first_ok() {
  local cmd
  for cmd in "$@"; do
    log "→ ${cmd}"
    if bash -lc "${cmd}"; then
      return 0
    fi
    log "  failed"
  done
  return 1
}

find_node_entry() {
  local d entry
  for d in "dist/apps/${APP}" "dist/${APP}" "dist/packages/${APP}" "dist"; do
    [ -d "$d" ] || continue
    entry="$(find "$d" -maxdepth 5 -type f -name 'main*.js' | head -n1 || true)"
    [ -n "${entry:-}" ] && { printf "%s\n" "$entry"; return 0; }
  done
  return 1
}

run_dev() {
  case "${TYPE}" in
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    nest)
      local INSPECT_FLAG; INSPECT_FLAG="$(nx_inspect_flag)"
      if [ "${INSPECT_FLAG}" = "--inspect=false" ]; then
        exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --watch --inspect=false ${EXTRA_ARGS}"
      else
        exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --watch ${INSPECT_FLAG} --port=${INSPECT_PORT} ${EXTRA_ARGS}"
      fi
      ;;
    worker)
      local INSPECT_FLAG; INSPECT_FLAG="$(nx_inspect_flag)"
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

run_prod() {
  case "${TYPE}" in
    csr|ssr)
      first_ok \
        "npx nx run ${APP}:serve:production --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}" \
        "npx nx run ${APP}:start --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}" \
        "npx nx run ${APP}:preview --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}" \
        "npx nx run ${APP}:build --verbose --configuration=production ${EXTRA_ARGS} && npx nx run ${APP}:preview --verbose --host=${HOST} --port=${PORT}"
      log "ERROR: no production target for ${APP} (${TYPE})."; exit 31
      ;;
    nest|worker)
      if first_ok \
        "npx nx run ${APP}:serve:production --verbose ${EXTRA_ARGS}" \
        "npx nx run ${APP}:start --verbose ${EXTRA_ARGS}" \
        "npx nx run ${APP}:start:production --verbose ${EXTRA_ARGS}" \
        "npx nx run ${APP}:build --verbose --configuration=production ${EXTRA_ARGS}"
      then
        :
      fi
      # If last step was a build, try to launch dist entry:
      local ENTRY; ENTRY="$(find_node_entry || true)"
      if [ -n "${ENTRY:-}" ]; then
        log "Launching built service → node ${ENTRY}"
        exec bash -lc "node \"${ENTRY}\""
      fi
      # As a last attempt try start again (some workspaces only define start)
      first_ok \
        "npx nx run ${APP}:start --verbose ${EXTRA_ARGS}"
      log "ERROR: could not run ${APP} (${TYPE}) in production."; exit 32
      ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

main() {
  log "APP=${APP} TYPE=${TYPE} NO_WATCH=$NO_WATCH_MODE → mode=$([ "${NO_WATCH_MODE}" != "true" ] && echo dev || echo prod)"
  ensure_deps
  setup_nx_state
  nx_reset_if_requested
  trap 'exit 0' TERM INT
  if [ "${NO_WATCH_MODE}" != "true" ]; then run_dev; else run_prod; fi
}

main "$@"
