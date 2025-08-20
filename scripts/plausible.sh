#!/usr/bin/env bash

docker compose \
  -f ./vendor/plausible/compose.yml \
  -f ./vendor/plausible-overlay/compose.override.yml \
  up -d