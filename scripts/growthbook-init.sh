#!/usr/bin/env bash
set -euo pipefail

APP_ORIGIN="http://localhost:3000"
API_HOST="http://localhost:3100"

# Paths
BASE_COMPOSE="./vendor/growthbook/docker-compose.yml"
SEED_DIR="./vendor/growthbook/seed/growthbook"
SEED_ARCHIVE="./vendor/growthbook/seed/growthbook.archive.gz"
MONGO_INIT_DIR="./vendor/growthbook/mongo-init"
OVERRIDE_FILE="./vendor/growthbook/docker-compose.init.override.yml"

abspath() { case "$1" in /*) printf "%s\n" "$1";; *) printf "%s\n" "$PWD/$1";; esac; }

# Ensure external network expected by compose exists (no-op if present)
docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring >/dev/null 2>&1

prepare_mongo_init() {
  local have_seed="no"
  mkdir -p "$MONGO_INIT_DIR/seed"

  # Prefer archive, else copy folder (no rsync dependency)
  if [[ -f "$SEED_ARCHIVE" ]]; then
    cp -f "$SEED_ARCHIVE" "$MONGO_INIT_DIR/seed/growthbook.archive.gz"
    have_seed="yes"
  fi
  if [[ -d "$SEED_DIR" ]]; then
    rm -rf "$MONGO_INIT_DIR/seed/growthbook"
    mkdir -p "$MONGO_INIT_DIR/seed/growthbook"
    cp -a "$SEED_DIR"/. "$MONGO_INIT_DIR/seed/growthbook/"
    have_seed="yes"
  fi

  if [[ "$have_seed" == "yes" ]]; then
    cat > "$MONGO_INIT_DIR/10-restore.sh" <<'EOSH'
#!/usr/bin/env bash
set -e

ARCHIVE_PATH="/docker-entrypoint-initdb.d/seed/growthbook.archive.gz"
DIR_PATH="/docker-entrypoint-initdb.d/seed/growthbook"

COUNT=$(mongosh --username "$MONGO_INITDB_ROOT_USERNAME" \
                --password "$MONGO_INITDB_ROOT_PASSWORD" \
                --host localhost \
                --authenticationDatabase admin \
                --quiet \
                --eval 'db.getSiblingDB("growthbook").users.countDocuments()')

if [[ "$COUNT" != "0" ]]; then
  echo "[mongo-init] GrowthBook DB already has users ($COUNT); skipping seed."
  exit 0
fi

echo "[mongo-init] Seeding GrowthBook database…"

if [[ -f "$ARCHIVE_PATH" ]]; then
  mongorestore --username "$MONGO_INITDB_ROOT_USERNAME" \
               --password "$MONGO_INITDB_ROOT_PASSWORD" \
               --authenticationDatabase admin \
               --gzip \
               --archive="$ARCHIVE_PATH" \
               --nsInclude 'growthbook.*'
  echo "[mongo-init] Restore from archive complete."
  exit 0
fi

if [[ -d "$DIR_PATH" ]]; then
  GZIP_FLAG=""
  compgen -G "$DIR_PATH"/*.gz >/dev/null && GZIP_FLAG="--gzip"
  mongorestore --username "$MONGO_INITDB_ROOT_USERNAME" \
               --password "$MONGO_INITDB_ROOT_PASSWORD" \
               --authenticationDatabase admin \
               $GZIP_FLAG \
               --db growthbook \
               "$DIR_PATH"
  echo "[mongo-init] Restore from directory complete."
  exit 0
fi

echo "[mongo-init] No seed archive or directory found. Nothing to restore."
EOSH
    chmod +x "$MONGO_INIT_DIR/10-restore.sh"
    return 0
  else
    return 1
  fi
}

generate_override() {
  local with_seed="$1"
  local host_init_abs; host_init_abs="$(abspath "$MONGO_INIT_DIR")"

  # Write a minimal override with literal values (no env interpolation)
  cat > "$OVERRIDE_FILE" <<EOY
services:
  growthbook:
    environment:
      APP_ORIGIN: "$APP_ORIGIN"
      API_HOST: "$API_HOST"
EOY

  if [[ "$with_seed" == "yes" ]]; then
    cat >> "$OVERRIDE_FILE" <<EOY
  mongo:
    volumes:
      - ${host_init_abs}:/docker-entrypoint-initdb.d:ro
EOY
  fi
}

main() {
  echo "→ Checking for seed:"
  echo "   - $SEED_ARCHIVE"
  echo "   - $SEED_DIR"

  if prepare_mongo_init; then
    echo "✔ Seed found; prepared mongo-init."
    generate_override "yes"
  else
    echo "⚠ No seed found; starting without auto-onboarding."
    generate_override "no"
  fi

  echo "→ Bringing up GrowthBook…"
  docker compose -f "$BASE_COMPOSE" -f "$OVERRIDE_FILE" up -d

  echo
  echo "✓ Done. GrowthBook is starting."
  echo "  APP_ORIGIN = $APP_ORIGIN"
  echo "  API_HOST   = $API_HOST"
  echo
  echo "Note: Seeding runs only on first initialization of the Mongo data volume."
}

main "$@"
