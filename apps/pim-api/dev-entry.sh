#!/usr/bin/env sh
set -e

# fixes "Waiting for @velo/storefront-api:serve:development in another nx process"
mkdir -p /app/.nx /home/node/.cache
[ -w /app/.nx ] || chown -R 1000:1000 /app/.nx /home/node/.cache || true

npx nx daemon --stop || true
npx nx reset || true
rm -rf node_modules/.cache/nx || true

exec npx nx serve storefront-api --watch --verbose