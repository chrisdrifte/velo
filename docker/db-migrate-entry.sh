#!/usr/bin/env bash
set -euo pipefail

log() { printf "[db-migrate] %s\n" "$*"; }

# ---------- DB config (from env) ----------
PGHOST="${POSTGRES_HOST:-postgres}"
PGPORT="${POSTGRES_PORT:-5432}"
PGDATABASE="${POSTGRES_DB:-app}"
PGUSER="${POSTGRES_USER:-app}"
PGPASSWORD="${POSTGRES_PASSWORD:-app}"
export PGPASSWORD

TIMEOUT_SEC="${DBMIG_TIMEOUT:-60}"
SLEEP_SEC="${DBMIG_INTERVAL:-2}"

# ---------- Script config ----------
# Work from the compiled output directory so relative paths match the build layout
DBMIG_CWD="${DBMIG_CWD:-/app/dist}"

# Default command runs the compiled entry (ESM)
SCRIPT_CMD="${DBMIG_CMD:-node index.js}"

# If you want this job to never fail the Compose up (e.g. seed-only), set to "true"
IGNORE_ERRORS="${DBMIG_IGNORE_ERRORS:-false}"

# ---------- Wait for Postgres ----------
log "Waiting for Postgres ${PGUSER}@${PGHOST}:${PGPORT}/${PGDATABASE} (timeout ${TIMEOUT_SEC}s)..."
end_ts=$(( $(date +%s) + TIMEOUT_SEC ))
until pg_isready -h "${PGHOST}" -p "${PGPORT}" -U "${PGUSER}" >/dev/null 2>&1 && \
     psql "postgresql://${PGUSER}:${PGPASSWORD}@${PGHOST}:${PGPORT}/${PGDATABASE}" -c 'SELECT 1;' >/dev/null 2>&1
do
  if (( $(date +%s) >= end_ts )); then
    log "Timed out waiting for Postgres."
    [[ "${IGNORE_ERRORS}" == "true" ]] && exit 0 || exit 1
  fi
  sleep "${SLEEP_SEC}"
done
log "Postgres is ready and credentials validated."

# ---------- Ensure correct working dir + env defaults for paths ----------
if [[ ! -d "${DBMIG_CWD}" ]]; then
  log "Expected directory not found: ${DBMIG_CWD}"
  [[ "${IGNORE_ERRORS}" == "true" ]] && exit 0 || exit 1
fi

# These envs let your code override its own defaults if present
export MIGRATIONS_DIR="${MIGRATIONS_DIR:-${DBMIG_CWD}/migrations}"
export DATA_DIR="${DATA_DIR:-${DBMIG_CWD}/sampledata}"

cd "${DBMIG_CWD}"
log "CWD=$(pwd)"
log "MIGRATIONS_DIR=${MIGRATIONS_DIR}"
log "DATA_DIR=${DATA_DIR}"
log "Running: ${SCRIPT_CMD}"

set +e
bash -lc "${SCRIPT_CMD}"
status=$?
set -e

if [[ "${IGNORE_ERRORS}" == "true" ]]; then
  log "Completed with status ${status}, but DBMIG_IGNORE_ERRORS=true → exiting 0"
  exit 0
fi

log "Completed with status ${status}"
exit "${status}"
