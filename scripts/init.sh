#!/bin/bash

set -euo pipefail

chmod +x docker/cmd.nx.sh

docker network create monitoring >/dev/null 2>&1 || true

npm run autofix -- -y
npm run qa
npm run start