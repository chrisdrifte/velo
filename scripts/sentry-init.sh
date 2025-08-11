#!/bin/bash

cd ./vendor/sentry

./install.sh --no-report-self-hosted-issues

docker network inspect sentry_net >/dev/null 2>&1 || docker network create sentry_net >/dev/null 2>&1

docker compose \
  -f docker-compose.yml \
  -f ../sentry-overlay/docker-compose.override.yml \
  up -d --build

cd ../../