ARG NODE_IMAGE=node:20-bookworm-slim

FROM ${NODE_IMAGE} AS deps
WORKDIR /app

USER root
RUN mkdir -p /app && chown -R node:node /app /home/node
USER node

COPY --chown=node:node package*.json nx.json tsconfig*.json ./
COPY --chown=node:node apps ./apps
COPY --chown=node:node libs ./libs

ENV NPM_CONFIG_AUDIT=false NPM_CONFIG_FUND=false NPM_CONFIG_PROGRESS=false
RUN --mount=type=cache,id=velo-npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --workspaces --include-workspace-root

FROM ${NODE_IMAGE} AS builder
WORKDIR /app
USER node

USER root
RUN mkdir -p /app/.nx/cache /home/node/.cache \
    && chown -R node:node /app /home/node
USER node

COPY --from=deps /app/node_modules ./node_modules
COPY --chown=node:node . .

ENV NX_DAEMON=false CI=true \
    NX_CACHE_DIRECTORY=/app/.nx/cache \
    XDG_CACHE_HOME=/home/node/.cache
RUN npx nx build db --configuration=production --no-cloud --skip-nx-cache

FROM ${NODE_IMAGE} AS runner
WORKDIR /app
USER root

RUN apt-get update \
    && apt-get install -y --no-install-recommends bash curl \
    && rm -rf /var/lib/apt/lists/*
USER node

ENV NODE_ENV=production

COPY --chown=node:node --from=builder /app/apps/db/dist ./dist

COPY --chown=node:node apps/db/src/migrations ./migrations
COPY --chown=node:node apps/db/src/testdata ./testdata

COPY --chown=node:node --chmod=0755 scripts ./scripts

ENV MIGRATIONS_DIR=/app/migrations \
    TESTDATA_DIR=/app/testdata

CMD ["/bin/sh", "-lc", "./scripts/wait-for-it.sh $POSTGRES_HOST:$POSTGRES_PORT --timeout=30 --strict -- node dist/index.js"]
