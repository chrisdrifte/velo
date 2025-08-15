#!/usr/bin/env bash
set -euo pipefail

APP="${APP:?APP is required}"           # e.g. cms, cms-api, storefront
TYPE="${TYPE:?TYPE is required}"        # csr | nest | ssr | worker
PORT="${PORT:-3000}"
HOST="${HOST:-0.0.0.0}"
EXTRA_ARGS="${EXTRA_ARGS:-}"            # optional extra flags per service
CONFIGURATION="${CONFIGURATION:-}"      # optional; dev/prod build selection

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
    csr)    by_type="${WATCH_CSR:-true}" ;;
    nest)   by_type="${WATCH_NEST:-true}" ;;
    ssr)    by_type="${WATCH_SSR:-true}" ;;
    worker) by_type="${WATCH_WORKER:-true}" ;;
  esac
  if [ -n "$by_app" ]; then echo "$by_app"; else echo "$by_type"; fi
}

effective_configuration() {
  # explicit CONFIGURATION wins; else production if NODE_ENV=production or not watching; else development
  if [ -n "$CONFIGURATION" ]; then
    echo "$CONFIGURATION"
  elif [ "${NODE_ENV:-}" = "production" ] || [ "${WATCH_VAL}" = "false" ]; then
    echo "production"
  else
    echo "development"
  fi
}

# ---------- run modes ----------
run_watch_with_nx() {
  case "$TYPE" in
    # Vite/Nuxt/Next dev: pass host/port directly
    csr|ssr)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} ${EXTRA_ARGS}"
      ;;
    # Nest/worker dev: keep --watch
    nest|worker)
      exec bash -lc "npx nx run ${APP}:serve --verbose --host=${HOST} --port=${PORT} --watch ${EXTRA_ARGS}"
      ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

run_csr_nowatch() {
  local cfg; cfg="$(effective_configuration)"
  NX_DAEMON=false bash -lc "npx nx build ${APP} --verbose --configuration=${cfg} ${EXTRA_ARGS}"
  # Prefer a :preview target if present; otherwise vite preview with outDir
  if npx nx show project "${APP}" 2>/dev/null | grep -q ':preview'; then
    exec NX_DAEMON=false bash -lc "npx nx run ${APP}:preview --verbose --host=${HOST} --port=${PORT} -- --strictPort ${EXTRA_ARGS}"
  else
    exec NX_DAEMON=false bash -lc "npx vite preview --verbose --host ${HOST} --port ${PORT} --strictPort --base / --outDir apps/${APP}/dist -- ${EXTRA_ARGS}"
  fi
}

run_nowatch_nest_or_worker() {
  local cfg; cfg="$(effective_configuration)"
  NX_DAEMON=false bash -lc "npx nx build ${APP} --verbose --configuration=${cfg} ${EXTRA_ARGS}"
  exec node "apps/${APP}/dist/main.js"
}

run_nowatch_ssr() {
  local cfg; cfg="$(effective_configuration)"
  local vite_mode_flag=""
  [ "$cfg" = "production" ] && vite_mode_flag="-- --mode=production"
  NX_DAEMON=false bash -lc "npx nx build ${APP} --verbose --configuration=${cfg} ${vite_mode_flag} ${EXTRA_ARGS}"

  local entry="apps/${APP}/.output/server/index.mjs"
  if [ ! -f "$entry" ]; then
    log "ERROR: expected SSR entry '$entry' not found. Did the build produce .output?"
    exit 3
  fi

  export NITRO_HOST="${NITRO_HOST:-$HOST}"
  export NITRO_PORT="${NITRO_PORT:-$PORT}"
  export HOST PORT
  export NODE_OPTIONS="${NODE_OPTIONS:-"--enable-source-maps"}"

  log "Starting SSR with node ${entry} (cfg=${cfg})"
  exec node "$entry"
}

# ---------- main ----------
main() {
  WATCH_VAL="$(watch_flag)"
  log "APP=${APP} TYPE=${TYPE} PORT=${PORT} WATCH=${WATCH_VAL}"
  ensure_deps
  forward_signals

  case "${WATCH_VAL}:${TYPE}" in
    true:csr|true:nest|true:ssr|true:worker)
      run_watch_with_nx ;;
    false:csr)
      run_csr_nowatch ;;
    false:nest|false:worker)
      run_nowatch_nest_or_worker ;;
    false:ssr)
      run_nowatch_ssr ;;
    *)
      log "Unknown TYPE='${TYPE}'"; exit 2 ;;
  esac
}

main "$@"
