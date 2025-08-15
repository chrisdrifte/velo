#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"           # e.g. cms, cms-api, storefront, storefront-worker
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker
PORT="${PORT:-3000}"
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"            # optional extra flags per service

log() { printf "[cmd.nx] %s\n" "$*"; }

forward_signals() {
  # forward SIGTERM/SIGINT to child so 'docker stop' is graceful
  trap '[[ -n "${child_pid:-}" ]] && kill -TERM "$child_pid" 2>/dev/null || true' TERM INT
}

ensure_deps() {
  if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null || true)" ]; then
    log "node_modules empty → npm ci"
    npm ci
  fi
}

setup_nx_daemon() {
  # --- Nx Daemon defaults (dev only) ------------------------------------------
  # For Vite (csr/ssr) keep daemon off. For Nest/worker turn it on to get restarts.
  case "$TYPE" in
    nest|worker) : "${NX_DAEMON:=true}" ;;
    csr|ssr)     : "${NX_DAEMON:=false}" ;;
  esac
  export NX_DAEMON

  # Ensure the socket dir lives in the bind mount so restarts are reliable in Docker
  export NX_DAEMON_SOCKET_DIR="${NX_DAEMON_SOCKET_DIR:-/workspace/.nx/daemon}"
  mkdir -p "$NX_DAEMON_SOCKET_DIR"

  log "NX_DAEMON=${NX_DAEMON} NX_DAEMON_SOCKET_DIR=${NX_DAEMON_SOCKET_DIR}"

  # Proactively start (or verify) the daemon so watches hook up immediately
  if [ "${NX_DAEMON}" = "true" ]; then
    npx nx daemon >/dev/null 2>&1 || true
  fi
}

# Dev-only runner: never builds. Compose prod images handle builds.
run_dev() {
  case "$TYPE" in
    # Vite/TanStack/SSR dev servers
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    # Nest dev servers (often expose HTTP) → pass host/port and watch
    nest)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} --watch ${EXTRA_ARGS}"
      ;;
    # Queue/worker processes typically don't take host/port → just watch
    worker)
      exec bash -lc "npx nx run ${APP}:serve --verbose --watch ${EXTRA_ARGS}"
      ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

main() {
  log "APP=${APP} TYPE=${TYPE} PORT=${PORT} (dev mode)"
  ensure_deps
  setup_nx_daemon
  forward_signals
  run_dev
}

main "$@"
