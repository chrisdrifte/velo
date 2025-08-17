#!/bin/bash

docker network inspect monitoring >/dev/null 2>&1 || docker network create monitoring >/dev/null 2>&1

docker compose \
  -f ./vendor/growthbook/docker-compose.yml \
  up -d