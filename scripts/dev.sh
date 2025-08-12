#!/bin/bash

set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-compose.dev.yaml}"
PROJECT_NAME="${PROJECT_NAME:-velo}"
BUILD_FLAG="${BUILD_FLAG:-}"
TIMEOUT="${TIMEOUT:-180}"

dc() { docker compose -p "${PROJECT_NAME}" -f "${COMPOSE_FILE}" "$@"; }

wait_healthy() {
  local svc="$1" start ts cid status
  start=$(date +%s)
  while true; do
    cid="$(dc ps -q "${svc}" || true)"
    if [[ -n "${cid}" ]]; then
      status="$(docker inspect --format='{{.State.Health.Status}}' "${cid}" 2>/dev/null || echo "")"
      [[ "${status}" == "healthy" ]] && return 0
      [[ "${status}" == "unhealthy" ]] && return 1
    fi
    ts=$(date +%s)
    (( ts - start > TIMEOUT )) && return 1
    sleep 2
  done
}

# infra
dc up -d ${BUILD_FLAG} traefik postgres
wait_healthy postgres || true

# apis
sleep 1
dc up -d ${BUILD_FLAG} db-migrate cms-api pim-api storefront-api

# frontends
sleep 1
dc up -d ${BUILD_FLAG} cms pim storefront

# services infra
sleep 1
dc up -d ${BUILD_FLAG} plausible_db plausible_events_db
wait_healthy plausible_db || true
wait_healthy plausible_events_db || true

# services
sleep 1
dc up -d ${BUILD_FLAG} plausible


dc logs -f
