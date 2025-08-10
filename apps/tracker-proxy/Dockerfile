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
ARG BASE_PATH
ENV BASE_PATH=$BASE_PATH

RUN NX_DAEMON=false BASE_PATH=$BASE_PATH nx build tracker-proxy --configuration=production --no-cloud --skip-nx-cache

FROM node:24-alpine

RUN apk add --no-cache curl

ARG BASE_PATH
ENV BASE_PATH=${BASE_PATH%/}/

COPY --from=builder /app/apps/cms-api/dist/ ./
RUN npm ci

EXPOSE 3000

HEALTHCHECK --interval=60s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000${BASE_PATH} || exit 1

CMD ["sh", "-c", "BASE_PATH=$BASE_PATH node ./main.js"]