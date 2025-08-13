ARG IMAGE="20-bookworm-slim"

FROM node:${IMAGE} AS deps

WORKDIR /app

COPY package*.json eslint.config.mjs nx.json tsconfig.* ./
RUN npm ci

FROM node:${IMAGE} AS builder

WORKDIR /app

COPY --from=deps /app .
COPY apps ./apps
COPY libs ./libs

ENV NODE_ENV=production

RUN NX_DAEMON=false npx nx build db --no-cloud --skip-nx-cache

# --- final stage ---
FROM node:20-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

COPY --from=builder /app/apps/db/dist/package.json ./package.json
RUN npm i

COPY --from=builder /app/apps/db/dist/ ./

COPY apps/db/src/migrations ./migrations
COPY apps/db/src/testdata ./testdata
COPY scripts ./scripts

RUN apt-get update \
    && apt-get install -y --no-install-recommends bash \
    && rm -rf /var/lib/apt/lists/*

ENV MIGRATIONS_DIR=/app/migrations
ENV TESTDATA_DIR=/app/testdata

CMD ["/bin/sh", "-c", "./scripts/wait-for-it.sh $POSTGRES_HOST:$POSTGRES_PORT --timeout=30 --strict -- node ./index.js"]