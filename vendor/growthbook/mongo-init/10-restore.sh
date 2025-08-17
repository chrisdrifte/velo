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
