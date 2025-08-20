#!/usr/bin/env bash

docker compose \
  -f ./vendor/growthbook/docker-compose.yml \
  up -d