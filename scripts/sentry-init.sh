#!/usr/bin/env bash

cd ./vendor/sentry

./install.sh --no-report-self-hosted-issues

cd ../../

docker compose \
  -f ./vendor/sentry/docker-compose.yml \
  -f ./vendor/sentry-overlay/docker-compose.override.yml \
  up -d --build