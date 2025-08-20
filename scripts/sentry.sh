#!/usr/bin/env bash

docker compose \
  -f ./vendor/sentry/docker-compose.yml \
  -f ./vendor/sentry-overlay/docker-compose.override.yml \
  up -d