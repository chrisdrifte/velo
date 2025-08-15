#!/usr/bin/env sh
set -e

# fixes "Waiting for <task> in another nx process"
mkdir -p /home/node/app/.nx /home/node/.cache
[ -w /home/node/app/.nx ] || chown -R 1000:1000 /home/node/app/.nx /home/node/.cache || true

npx nx daemon --stop || true
npx nx reset || true
rm -rf node_modules/.cache/nx || true

exec npx nx serve storefront-api --watch --verbose