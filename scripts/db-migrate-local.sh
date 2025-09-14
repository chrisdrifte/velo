#!/usr/bin/env bash
# Workaround for db-migrate when Docker build fails due to network restrictions
# This script runs migrations locally using a temporary PostgreSQL container

set -euo pipefail

log() { printf "[db-migrate-local] %s\n" "$*"; }

# Check if env files exist
if [ ! -f .env.dev.local ]; then
  log "Environment file .env.dev.local not found. Running env sync first..."
  npx nx run env-scripts:sync
fi

# Source environment variables
source .env.dev.local

# Extract postgres credentials from env
: "${POSTGRES_PORT:=5432}"
: "${POSTGRES_DB:=velo}"
: "${POSTGRES_USER:=velo}"
: "${POSTGRES_PASSWORD_SECRET:=velo}"

log "Starting temporary PostgreSQL container..."
CONTAINER_NAME="velo-db-migrate-$$"

# Start postgres container
docker run --name "$CONTAINER_NAME" \
  -e POSTGRES_PASSWORD="$POSTGRES_PASSWORD_SECRET" \
  -e POSTGRES_USER="$POSTGRES_USER" \
  -e POSTGRES_DB="$POSTGRES_DB" \
  -p "$POSTGRES_PORT:5432" \
  -d postgres:16-alpine

# Wait for postgres to be ready
log "Waiting for PostgreSQL to be ready..."
for i in {1..30}; do
  if docker exec "$CONTAINER_NAME" pg_isready -U "$POSTGRES_USER" >/dev/null 2>&1; then
    log "PostgreSQL is ready"
    break
  fi
  if [ $i -eq 30 ]; then
    log "Timeout waiting for PostgreSQL"
    docker stop "$CONTAINER_NAME" && docker rm "$CONTAINER_NAME"
    exit 1
  fi
  sleep 2
done

# Build the db app
log "Building database migration app..."
npx nx build db

# Run migrations
log "Running database migrations..."
cd apps/db/dist
POSTGRES_HOST=localhost \
POSTGRES_PORT="$POSTGRES_PORT" \
POSTGRES_DB="$POSTGRES_DB" \
POSTGRES_USER="$POSTGRES_USER" \
POSTGRES_PASSWORD_SECRET="$POSTGRES_PASSWORD_SECRET" \
node index.js

cd ../../..

# Cleanup
log "Cleaning up PostgreSQL container..."
docker stop "$CONTAINER_NAME" && docker rm "$CONTAINER_NAME"

log "Database migration completed successfully!"