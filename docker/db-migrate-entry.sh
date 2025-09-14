#!/bin/sh
set -eu

log() { printf "[db-migrate] %s\n" "$*"; }

# Check required environment variables
: "${POSTGRES_HOST:?POSTGRES_HOST is required}"
: "${POSTGRES_PORT:?POSTGRES_PORT is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"
: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${POSTGRES_PASSWORD_SECRET:?POSTGRES_PASSWORD_SECRET is required}"

export PGPASSWORD="$POSTGRES_PASSWORD_SECRET"

# --- Wait for Postgres (60s timeout, poll every 2s) ---
log "Waiting for Postgres ${POSTGRES_USER}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB} (timeout 60s)..."
deadline=$(( $(date +%s) + 60 ))
until pg_isready -h "$POSTGRES_HOST" -p "$POSTGRES_PORT" -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1 && \
     psql -h "$POSTGRES_HOST" -p "$POSTGRES_PORT" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c 'SELECT 1;' >/dev/null 2>&1
do
  if [ $(date +%s) -ge $deadline ]; then
    log "Timed out waiting for Postgres."
    exit 1
  fi
  sleep 2
done
log "Postgres is ready."

# --- Run from build output ---
cd /app/dist || { log "Expected directory not found: /app/dist"; exit 1; }
log "CWD=$(pwd)"
log "Running: node index.js"

exec node index.js
