#!/bin/bash

set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/vendor/plausible-overlay/.env"
BASE_COMPOSE="$ROOT_DIR/vendor/plausible/compose.yml"
OVERRIDE_COMPOSE="$ROOT_DIR/vendor/plausible-overlay/compose.override.yml"

# Helper for consistent compose calls (important: --env-file so base compose interpolation works)
compose() {
  docker compose \
    --env-file "$ENV_FILE" \
    -f "$BASE_COMPOSE" \
    -f "$OVERRIDE_COMPOSE" \
    "$@"
}

# --- Pre-flight checks --------------------------------------------------------

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: Env file not found: $ENV_FILE"
  exit 1
fi

# Check that critical vars are present in the env file
grep -qE '^BASE_URL=' "$ENV_FILE" || { echo "ERROR: BASE_URL missing in $ENV_FILE"; exit 1; }
grep -qE '^SECRET_KEY_BASE=' "$ENV_FILE" || { echo "ERROR: SECRET_KEY_BASE missing in $ENV_FILE"; exit 1; }

# Ensure network exists
docker network inspect plausible_net >/dev/null 2>&1 || docker network create plausible_net >/dev/null 2>&1

echo "==> Bringing down existing Plausible stack and removing named volumes…"
compose down -v || true

# Optionally nuke any stray leftover volumes that match common names (best-effort; ignore errors)
# Comment these out if you prefer to keep all leftovers.
for v in plausible-db-data plausible-clickhouse-data plausible-clickhouse-logs; do
  docker volume rm "$v" >/dev/null 2>&1 || true
done

# --- Bring up databases only --------------------------------------------------

echo "==> Starting databases (Postgres & ClickHouse)…"
compose up -d plausible_db plausible_events_db

echo "==> Waiting for Postgres to become ready…"
# Wait for Postgres readiness (uses pg_isready inside the container)
for i in {1..60}; do
  if compose exec -T plausible_db bash -lc "pg_isready -U \${POSTGRES_USER:-plausible} -d \${POSTGRES_DB:-plausible}" >/dev/null 2>&1; then
    echo "    Postgres is ready."
    break
  fi
  sleep 2
  if [[ $i -eq 60 ]]; then
    echo "ERROR: Postgres did not become ready in time."
    compose logs --no-log-prefix plausible_db | tail -n 200 || true
    exit 1
  fi
done

echo "==> Ensuring ClickHouse database 'plausible' exists…"
# Try with clickhouse-client; fall back to HTTP if the client binary isn't available
if ! compose exec -T plausible_events_db bash -lc "command -v clickhouse-client >/dev/null"; then
  compose exec -T plausible_events_db bash -lc "curl -sS 'http://localhost:8123' -d 'CREATE DATABASE IF NOT EXISTS plausible'" >/dev/null
else
  compose exec -T plausible_events_db bash -lc "clickhouse-client -q 'CREATE DATABASE IF NOT EXISTS plausible'"
fi
echo "    ClickHouse database 'plausible' is ready."

# --- Start Plausible ----------------------------------------------------------

echo "==> Starting Plausible application…"
compose up -d plausible

# Quick sanity printout
echo "==> Verifying critical environment variables inside the app container…"
compose exec -T plausible env | grep -E '^(BASE_URL|SECRET_KEY_BASE|DATABASE_URL|PLAUSIBLE_DB_|CLICKHOUSE_)' || true

echo
echo "✅ Plausible initialized."
echo "   URL: $(grep -E '^BASE_URL=' "$ENV_FILE" | cut -d= -f2-)"
echo
echo "Tips:"
echo " - View app logs:     docker compose -f \"$BASE_COMPOSE\" -f \"$OVERRIDE_COMPOSE\" logs -f plausible"
echo " - View Postgres logs: docker compose -f \"$BASE_COMPOSE\" -f \"$OVERRIDE_COMPOSE\" logs -f plausible_db"
echo " - View ClickHouse logs: docker compose -f \"$BASE_COMPOSE\" -f \"$OVERRIDE_COMPOSE\" logs -f plausible_events_db"
