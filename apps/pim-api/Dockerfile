ARG IMAGE="20-bookworm-slim"

FROM node:${IMAGE} AS development

WORKDIR /app

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

RUN chown -R node:node /app
USER node

COPY --chown=node:node package*.json nx.json tsconfig*.json ./

ENV NPM_CONFIG_AUDIT=false NPM_CONFIG_FUND=false NPM_CONFIG_PROGRESS=false
RUN npm ci

ENV NODE_ENV=development \
    NX_DAEMON=true \
    CHOKIDAR_USEPOLLING=1 \
    CHOKIDAR_INTERVAL=300 \
    WATCHPACK_POLLING=true

ARG BASE_PATH
ENV VITE_BASE_PATH=$BASE_PATH

EXPOSE 3000

CMD ["npx", "nx", "serve", "pim-api", "--host=0.0.0.0", "--watch"]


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
ENV VITE_BASE_PATH=$BASE_PATH

RUN NX_DAEMON=false VITE_BASE_PATH=$BASE_PATH npx nx build pim-api --no-cloud --skip-nx-cache

FROM node:20-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

ARG BASE_PATH
ENV BASE_PATH=${BASE_PATH%/}/

COPY --from=builder /app/apps/pim-api/dist/ ./
RUN npm ci

EXPOSE 3000

HEALTHCHECK --interval=60s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000${BASE_PATH} || exit 1

CMD ["sh", "-c", "BASE_PATH=$BASE_PATH node ./main.js"]