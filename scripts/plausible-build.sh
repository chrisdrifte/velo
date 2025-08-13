#!/bin/bash

set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/vendor/plausible-overlay/.env"
BASE_COMPOSE="$ROOT_DIR/vendor/plausible/compose.yml"
OVERRIDE_COMPOSE="$ROOT_DIR/vendor/plausible-overlay/compose.override.yml"

compose() {
  docker compose \
    --env-file "$ENV_FILE" \
    -f "$BASE_COMPOSE" \
    -f "$OVERRIDE_COMPOSE" \
    "$@"
}

compose up -d --build
