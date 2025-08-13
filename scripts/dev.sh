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
dc up -d ${BUILD_FLAG} traefik postgres redis rabbitmq
wait_healthy postgres || true
wait_healthy redis || true
wait_healthy rabbitmq || true

# setup scripts
sleep 1
dc up -d ${BUILD_FLAG} db-migrate

# apis
sleep 1
dc up -d ${BUILD_FLAG} cms-api pim-api storefront-api

# workers
sleep 1
dc up -d ${BUILD_FLAG} storefront-worker

# frontends
sleep 1
dc up -d ${BUILD_FLAG} cms pim storefront

# dashboards
sleep 1
dc up -d ${BUILD_FLAG} redisinsight

dc logs -f
