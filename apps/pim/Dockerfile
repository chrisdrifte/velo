ARG IMAGE="20-bookworm-slim"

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

RUN NX_DAEMON=false VITE_BASE_PATH=$BASE_PATH npx nx build pim --no-cloud --skip-nx-cache

FROM nginx:1.29-bookworm 

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

ARG BASE_PATH
ENV BASE_PATH=${BASE_PATH%/}/

COPY --from=builder /app/apps/pim/dist /tmp/dist

RUN mkdir -p "/usr/share/nginx/html${BASE_PATH}" \
    && cp -r /tmp/dist/* "/usr/share/nginx/html${BASE_PATH}"

COPY apps/pim/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

HEALTHCHECK --interval=60s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000${BASE_PATH} || exit 1

CMD ["nginx", "-g", "daemon off;"]
