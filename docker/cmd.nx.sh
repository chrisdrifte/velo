#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"           # e.g. cms, cms-api, storefront
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker
PORT="${PORT:-3000}"
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"            # optional extra flags per service

# ---------- helpers ----------
log() { printf "[cmd.nx] %s\n" "$*"; }

forward_signals() {
  # forward SIGTERM/SIGINT to child (node/vite) so 'docker stop' is graceful
  trap '[[ -n "${child_pid:-}" ]] && kill -TERM "$child_pid" 2>/dev/null || true' TERM INT
}

ensure_deps() {
  if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null || true)" ]; then
    log "node_modules empty → npm ci"
    npm ci
  fi
}

# WATCH_<APP> (hyphens -> underscores) overrides; else type-level default; else true
watch_flag() {
  local app_upper; app_upper="$(echo "$APP" | tr '[:lower:]-' '[:upper:]_')"
  local app_var="WATCH_${app_upper}"
  local by_app="${!app_var:-}"
  local by_type="true"
  case "$TYPE" in
    csr)  by_type="${WATCH_CSR:-true}" ;;
    nest) by_type="${WATCH_NEST:-true}" ;;
    ssr)  by_type="${WATCH_SSR:-true}" ;;
    worker) by_type="${WATCH_WORKER:-true}" ;;
  esac
  if [ -n "$by_app" ]; then echo "$by_app"; else echo "$by_type"; fi
}

# ---------- run modes ----------
run_watch_with_nx() {
  case "$TYPE" in
    # Vite projects: NO --watch, pass host/port directly
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    # Nest/worker: keep --watch
    nest|worker)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} --watch ${EXTRA_ARGS}"
      ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

run_csr_nowatch() {
  NX_DAEMON=false bash -lc "npx nx build ${APP} --verbose --configuration=development ${EXTRA_ARGS}"
  # Prefer a :preview target if present; otherwise vite preview with outDir
  if npx nx show project "${APP}" 2>/dev/null | grep -q ':preview'; then
    exec NX_DAEMON=false bash -lc "npx nx run ${APP}:preview --verbose --host=${HOST} --port=${PORT} -- --strictPort ${EXTRA_ARGS}"
  else
    # note: EXTRA_ARGS after '--' so vite gets them (and not Nx)
    exec NX_DAEMON=false bash -lc "npx vite preview --verbose --host ${HOST} --port ${PORT} --strictPort --base / --outDir apps/${APP}/dist -- ${EXTRA_ARGS}"
  fi
}

run_nowatch_node() {
  NX_DAEMON=false bash -lc "npx nx build ${APP} --verbose --configuration=development ${EXTRA_ARGS}"
  # Nx default build output for server-side apps
  exec node "apps/${APP}/dist/main.js"
}

# ---------- main ----------
main() {
  log "APP=${APP} TYPE=${TYPE} PORT=${PORT} WATCH=$(watch_flag)"
  ensure_deps
  forward_signals

  case "$(watch_flag):${TYPE}" in
    true:csr|true:nest|true:ssr|true:worker)
      run_watch_with_nx ;;
    false:csr)
      run_csr_nowatch ;;
    false:nest|false:ssr|false:worker)
      run_nowatch_node ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

main "$@"
