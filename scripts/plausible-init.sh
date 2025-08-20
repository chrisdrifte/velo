#!/usr/bin/env bash
set -Eeuo pipefail

BASE_URL="https://analytics.velo.localhost"
SECRET_KEY_BASE="please-change-me-to-a-long-random-string"

# Paths
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BASE_COMPOSE="$ROOT_DIR/vendor/plausible/compose.yml"
OVERRIDE_COMPOSE="$ROOT_DIR/vendor/plausible-overlay/compose.override.yml"

log() { echo "==> $*"; }
die() { echo "ERROR: $*" >&2; exit 1; }

# Small wrapper so we don't repeat flags; inject vars inline (no .env file)
compose() {
  BASE_URL="$BASE_URL" SECRET_KEY_BASE="$SECRET_KEY_BASE" \
  docker compose -f "$BASE_COMPOSE" -f "$OVERRIDE_COMPOSE" "$@"
}

# Basic sanity
[ -n "$BASE_URL" ] || die "BASE_URL is empty"
[ -n "$SECRET_KEY_BASE" ] || die "SECRET_KEY_BASE is empty"

# If your compose expects an external 'monitoring' network, ensure it exists.
docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring >/dev/null 2>&1

# Reset stack
log "Bringing down Plausible stack (and named volumes)…"
compose down -v || true

# Databases up
log "Starting databases (Postgres & ClickHouse)…"
compose up -d plausible_db plausible_events_db

# Wait for Postgres in its container
log "Waiting for Postgres to become ready…"
attempts=60
while ! compose exec -T plausible_db pg_isready -q >/dev/null 2>&1; do
  attempts=$((attempts-1))
  if [ "$attempts" -le 0 ]; then
    die "Postgres did not become ready in time. Recent logs:"
  fi
  sleep 2
done
log "Postgres is ready."

# Ensure ClickHouse database
log "Ensuring ClickHouse database 'plausible' exists…"
compose exec -T plausible_events_db clickhouse-client -q "CREATE DATABASE IF NOT EXISTS plausible"
log "ClickHouse database 'plausible' is ready."

# App up
log "Starting Plausible application…"
compose up -d plausible

echo
echo "✅ Plausible initialized."
echo "   URL: $BASE_URL"
echo
