ARG NODE_IMAGE=node:20-bookworm-slim

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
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

COPY --from=deps /app/node_modules ./node_modules
COPY --chown=node:node . .

ENV NX_DAEMON=false CI=true \
    NX_CACHE_DIRECTORY=/app/.nx/cache \
    XDG_CACHE_HOME=/home/node/.cache
RUN npx nx build @velo/storefront-worker --configuration=production

FROM ${NODE_IMAGE} AS runner
WORKDIR /app
USER node

COPY --from=builder /app/apps/storefront-worker/dist ./dist

ENV NODE_ENV=production \
    NODE_OPTIONS=--enable-source-maps

CMD ["node", "dist/main.js"]

FROM ${NODE_IMAGE} AS dev
WORKDIR /app

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && chown -R node:node /app
USER node

COPY --chown=node:node package*.json nx.json tsconfig*.json ./
COPY --chown=node:node apps ./apps
COPY --chown=node:node libs ./libs
RUN --mount=type=cache,id=velo-npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --workspaces --include-workspace-root

ENV NODE_ENV=development \
    NX_DAEMON=true \
    CHOKIDAR_USEPOLLING=1 \
    CHOKIDAR_INTERVAL=300 \
    WATCHPACK_POLLING=true \
    NODE_OPTIONS=--enable-source-maps

COPY --chown=node:node apps/storefront-worker/dev-entry.sh /usr/local/bin/dev-entry
RUN chmod +x /usr/local/bin/dev-entry

ENTRYPOINT ["dev-entry"]
