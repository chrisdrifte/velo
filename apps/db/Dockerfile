# syntax=docker/dockerfile:1.7
ARG NODE_IMAGE=node:20-bookworm-slim

FROM ${NODE_IMAGE} AS deps
ARG APP_DIR=/home/node/app
USER root
RUN install -d -m 0755 -o node -g node "$APP_DIR" \
    && install -d -m 0755 -o node -g node /home/node/.npm /home/node/.nx-cache /home/node/.cache
WORKDIR $APP_DIR
USER node

ENV NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_PROGRESS=false

COPY --chown=node:node . .

RUN --mount=type=cache,id=npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --workspaces --include-workspace-root

FROM ${NODE_IMAGE} AS builder
ARG APP_DIR=/home/node/app
USER root
RUN install -d -m 0755 -o node -g node "$APP_DIR" \
    && install -d -m 0755 -o node -g node /home/node/.npm /home/node/.nx-cache /home/node/.cache
WORKDIR $APP_DIR
USER node

ENV NX_DAEMON=false \
    CI=true \
    NX_CACHE_DIRECTORY=/home/node/.nx-cache \
    XDG_CACHE_HOME=/home/node/.cache

COPY --chown=node:node --from=deps /home/node/app/node_modules ./node_modules
COPY --chown=node:node . .

RUN --mount=type=cache,target=/home/node/.nx-cache,uid=1000,gid=1000 \
    npx nx build db --configuration=production --no-cloud --skip-nx-cache

FROM ${NODE_IMAGE} AS runner
ARG APP_DIR=/home/node/app
USER root
RUN install -d -m 0755 -o node -g node "$APP_DIR" \
    && install -d -m 0755 -o node -g node /home/node/.npm /home/node/.nx-cache /home/node/.cache
WORKDIR $APP_DIR
USER node

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends bash curl \
    && rm -rf /var/lib/apt/lists/*
USER node

ENV NODE_ENV=production \
    NODE_OPTIONS=--enable-source-maps \
    MIGRATIONS_DIR=/app/dist/migrations \
    DATA_DIR=/app/dist/sampledata

COPY --chown=node:node --from=builder /home/node/app/apps/db/dist ./dist

WORKDIR $APP_DIR/dist
RUN --mount=type=cache,id=npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    sh -lc '[ -f package.json ] && npm i --omit=dev || true'
WORKDIR $APP_DIR

COPY --chown=node:node --chmod=0755 scripts ./scripts

CMD ["/bin/sh", "-lc", "./scripts/wait-for-it.sh $POSTGRES_HOST:$POSTGRES_PORT --timeout=30 --strict -- node dist/index.js"]
