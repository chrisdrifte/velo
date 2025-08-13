#!/bin/bash

BASE_URL="${BASE_URL:-http://dev.shopvelo.io:3000}"
BASE_URL="${BASE_URL%/}"

CHECKS="
/
storefront-api/
cms/
cms-api/
pim/
pim-api/
"

for path in $CHECKS; do
  full_url="${BASE_URL}/${path#/}"
  echo "Checking $full_url..."

  if curl -s -m 3 "$full_url" > /dev/null; then
    echo "✅ $full_url is healthy"
  else
    echo "❌ $full_url is not reachable"
  fi
done
