#!/bin/bash

cd ./vendor/sentry

./install.sh --no-report-self-hosted-issues

cd ../../

docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring >/dev/null 2>&1

docker compose \
  -f ./vendor/sentry/docker-compose.yml \
  -f ./vendor/sentry-overlay/docker-compose.override.yml \
  up -d --build