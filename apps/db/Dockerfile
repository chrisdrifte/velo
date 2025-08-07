ARG IMAGE="24-alpine"

FROM node:${IMAGE} AS deps

WORKDIR /app

COPY package*.json eslint.config.mjs nx.json tsconfig.* ./
COPY libs ./libs
RUN npm ci

FROM node:${IMAGE} AS builder

WORKDIR /app

COPY --from=deps /app .
COPY apps ./apps

ENV NODE_ENV=production

RUN NX_DAEMON=false npx nx build db --no-cloud --skip-nx-cache

FROM node:24-alpine

ENV NODE_ENV=production

COPY --from=builder /app/apps/db/dist/ ./
RUN npm i

RUN apk add --no-cache bash
COPY scripts ./scripts

CMD ["/bin/sh", "-c", "./scripts/wait-for-it.sh $POSTGRES_HOST:$POSTGRES_PORT --timeout=30 --strict -- node ./migrate.js"]
