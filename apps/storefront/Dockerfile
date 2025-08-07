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
ENV VITE_BASE_PATH=$BASE_PATH

RUN NX_DAEMON=false VITE_BASE_PATH=$BASE_PATH npx nx build storefront --no-cloud --skip-nx-cache

FROM node:24-alpine

COPY --from=builder /app/apps/storefront/.output/ ./

EXPOSE 3000

CMD ["node", "./server/index.mjs"]