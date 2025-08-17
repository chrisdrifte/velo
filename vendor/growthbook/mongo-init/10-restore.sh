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
