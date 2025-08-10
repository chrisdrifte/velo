#!/usr/bin/env bash
set -euo pipefail

HOSTS_LINE="# velo\n127.0.0.1 dev.shopvelo.io\n127.0.0.1 plausible.shopvelo.io"
HOSTS_FILE="/etc/hosts"

if ! grep -q "dev.shopvelo.io" "$HOSTS_FILE"; then
  echo "Adding velo hosts to $HOSTS_FILE"
  printf "%s\n" "$HOSTS_LINE" | sudo tee -a "$HOSTS_FILE" >/dev/null
else
  echo "Hosts already exist in $HOSTS_FILE"
fi

npm run autofix -- -y
npm run qa
npm run dev:build