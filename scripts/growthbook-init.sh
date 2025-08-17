#!/usr/bin/env bash
set -euo pipefail

# ===== Config you can tweak =====
BASE_COMPOSE="./vendor/growthbook/docker-compose.yml"
SEED_DIR="./vendor/growthbook/seed/growthbook"
MONGO_INIT_DIR="./vendor/growthbook/mongo-init"
OVERRIDE_FILE="./vendor/growthbook/docker-compose.init.override.yml"

# Defaults for app URLs (can override via env before running)
export GROWTHBOOK_APP_ORIGIN="${GROWTHBOOK_APP_ORIGIN:-http://localhost:3000}"
export GROWTHBOOK_API_HOST="${GROWTHBOOK_API_HOST:-http://localhost:3100}"

# Ensure external network used by compose exists
docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring >/dev/null 2>&1

# Create mongo init folder & restore script only if a seed is present
prepare_mongo_init() {
  if [[ -d "$SEED_DIR" ]]; then
    mkdir -p "$MONGO_INIT_DIR/seed"
    # Copy seed (idempotent)
    rsync -a --delete "$SEED_DIR"/ "$MONGO_INIT_DIR/seed/"
    # Write the restore script
    cat > "$MONGO_INIT_DIR/10-restore.sh" <<'EOSH'
#!/usr/bin/env bash
set -e

# Only run on first-ever init (official Mongo image calls this when /data/db is empty)
# Double-check the DB itself to avoid accidental re-seeding.
COUNT=$(mongosh --username "$MONGO_INITDB_ROOT_USERNAME" \
                --password "$MONGO_INITDB_ROOT_PASSWORD" \
                --host localhost \
                --authenticationDatabase admin \
                --quiet \
                --eval 'db.getSiblingDB("growthbook").users.countDocuments()')

if [[ "$COUNT" == "0" ]]; then
  echo "[mongo-init] Seeding GrowthBook database…"
  mongorestore --username "$MONGO_INITDB_ROOT_USERNAME" \
               --password "$MONGO_INITDB_ROOT_PASSWORD" \
               --authenticationDatabase admin \
               --db growthbook \
               /docker-entrypoint-initdb.d/seed
else
  echo "[mongo-init] GrowthBook DB already has users ($COUNT); skipping seed."
fi
EOSH
    chmod +x "$MONGO_INIT_DIR/10-restore.sh"
    return 0
  else
    return 1
  fi
}

# Generate a compose override that:
#  - mounts /docker-entrypoint-initdb.d for Mongo seeding (if seed exists)
#  - injects APP_ORIGIN/API_HOST for GrowthBook
generate_override() {
  local have_seed="$1"
  cat > "$OVERRIDE_FILE" <<'EOY'
services:
  growthbook:
    environment:
      APP_ORIGIN: ${GROWTHBOOK_APP_ORIGIN}
      API_HOST: ${GROWTHBOOK_API_HOST}
EOY

  if [[ "$have_seed" == "yes" ]]; then
    cat >> "$OVERRIDE_FILE" <<'EOY'
  mongo:
    volumes:
      - ./vendor/growthbook/mongo-init:/docker-entrypoint-initdb.d:ro
EOY
  fi
}

main() {
  echo "→ Checking for seed at $SEED_DIR"
  if prepare_mongo_init; then
    echo "✔ Seed found and mongo-init prepared."
    generate_override "yes"
    echo "→ Bringing up GrowthBook with seeding enabled…"
    docker compose -f "$BASE_COMPOSE" -f "$OVERRIDE_FILE" up -d
  else
    echo "⚠ No seed found. Starting without auto-onboarding."
    # Still provide APP_ORIGIN/API_HOST via override for good measure
    generate_override "no"
    docker compose -f "$BASE_COMPOSE" -f "$OVERRIDE_FILE" up -d
  fi

  echo "✓ Done. GrowthBook is starting."
  echo "   APP_ORIGIN=${GROWTHBOOK_APP_ORIGIN}"
  echo "   API_HOST=${GROWTHBOOK_API_HOST}"
  echo
  echo "Notes:"
  echo " - Seeding runs only on first initialization of the Mongo data volume."
  echo " - To re-seed, remove the Mongo volume (e.g. 'docker volume rm <project>_mongodata') and re-run."
}

main "$@"
