#!/bin/bash

set -euo pipefail

HOSTS_FILE="/etc/hosts"

# host → ip pairs (add more lines here)
HOSTS=(
  "dev.shopvelo.io 127.0.0.1"
  "plausible.shopvelo.io 127.0.0.1"
  "sentry.shopvelo.io 127.0.0.1"
  "rabbitmq.shopvelo.io 127.0.0.1"
)

SUDO=""
[[ -w "$HOSTS_FILE" ]] || SUDO="sudo"

header_added=0
backed_up=0
backup_path="$HOSTS_FILE.$(date +%Y%m%d%H%M%S).bak"

for pair in "${HOSTS[@]}"; do
  host="${pair%% *}"
  ip="${pair##* }"

  # if host not present on any non-comment line, append it
  if ! grep -qE "^[[:space:]]*[^#].*\b${host}\b" "$HOSTS_FILE"; then
    # backup once before first change
    if (( backed_up == 0 )); then
      $SUDO cp "$HOSTS_FILE" "$backup_path"
      echo "Backed up $HOSTS_FILE to $backup_path"
      ((backed_up=1))
    fi

    if (( header_added == 0 )); then
      printf "\n# velo\n" | $SUDO tee -a "$HOSTS_FILE" >/dev/null
      header_added=1
    fi

    printf "%s %s\n" "$ip" "$host" | $SUDO tee -a "$HOSTS_FILE" >/dev/null
    echo "Added $host -> $ip"
  else
    echo "Already has $host"
  fi
done

docker network create plausible_net
docker network create sentry_net

npm run autofix -- -y
npm run qa
npm run dev:build