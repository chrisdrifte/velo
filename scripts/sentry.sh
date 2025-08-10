#!/bin/bash

docker network inspect sentry_net >/dev/null 2>&1 || docker network create sentry_net >/dev/null 2>&1

docker compose \
  -f ./vendor/sentry/docker-compose.yml \
  -f ./vendor/sentry-overlay/docker-compose.override.yml \
  up -d