ARG NODE_IMAGE=node:20-bookworm-slim

FROM ${NODE_IMAGE} AS deps
WORKDIR /app

RUN --mount=type=cache,id=velo-npm-cache,target=/root/.npm \
    true

COPY package*.json nx.json tsconfig*.json eslint.config.* ./
COPY apps ./apps
COPY libs ./libs

ENV NPM_CONFIG_AUDIT=false NPM_CONFIG_FUND=false NPM_CONFIG_PROGRESS=false
RUN --mount=type=cache,id=velo-npm-cache,target=/root/.npm \
    npm ci --workspaces --include-workspace-root

FROM ${NODE_IMAGE} AS builder
WORKDIR /app

COPY --from=deps /app ./
ENV NX_DAEMON=false CI=true
RUN npx nx build db --configuration=production --no-cloud --skip-nx-cache

FROM ${NODE_IMAGE} AS runner
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends bash curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/apps/db/dist ./dist

RUN --mount=type=cache,id=velo-npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm --prefix ./dist install --omit=dev

WORKDIR /app/dist
RUN --mount=type=cache,id=velo-npm-cache,target=/root/.npm \
    [ -f package.json ] && npm ci --omit=dev || true
WORKDIR /app

COPY --chmod=0755 scripts ./scripts

ENV NODE_ENV=production \
    MIGRATIONS_DIR=/app/dist/migrations \
    TESTDATA_DIR=/app/dist/testdata

USER node
CMD ["/bin/sh", "-lc", "./scripts/wait-for-it.sh $POSTGRES_HOST:$POSTGRES_PORT --timeout=30 --strict -- node dist/index.js"]
