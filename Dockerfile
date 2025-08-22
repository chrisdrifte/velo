# syntax=docker/dockerfile:1.7-labs

FROM node:20-alpine AS base
WORKDIR /workspace

RUN apk add --no-cache bash git openssh curl libc6-compat

RUN mkdir -p /workspace && chown -R node:node /workspace

COPY --chown=node:node package*.json nx.json tsconfig.base.json eslint.config.* ./
COPY --chown=node:node --parents apps/*/package.json libs/*/package.json ./

FROM base AS dev
ENV NODE_ENV=development

USER node
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    --mount=type=cache,target=/workspace/.nxcache,uid=1000,gid=1000 \
    npm ci

USER root
COPY docker/start.sh /usr/local/bin/start
RUN chmod +x /usr/local/bin/start
USER node

CMD ["bash", "-lc", "npm --version && node --version"]

FROM base AS builder

USER node
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    --mount=type=cache,target=/workspace/.nxcache,uid=1000,gid=1000 \
    npm ci

COPY --chown=node:node . .

ARG APP
ARG BUILD_CONFIGURATION=production
ENV NX_CACHE_DIRECTORY=/workspace/.nxcache

# Make .env vars available at build time
ARG VITE_DOCS_URL
ARG VITE_TRAEFIK_DASHBOARD_URL
ARG VITE_POSTGRES_DASHBOARD_URL
ARG VITE_RABBITMQ_DASHBOARD_URL
ARG VITE_REDIS_DASHBOARD_URL
ARG VITE_CMS_URL
ARG VITE_CMS_API_URL
ARG VITE_PIM_URL
ARG VITE_PIM_API_URL
ARG VITE_STOREFRONT_URL
ARG VITE_STOREFRONT_API_URL

ENV VITE_DOCS_URL=$VITE_DOCS_URL \
    VITE_TRAEFIK_DASHBOARD_URL=$VITE_TRAEFIK_DASHBOARD_URL \
    VITE_POSTGRES_DASHBOARD_URL=$VITE_POSTGRES_DASHBOARD_URL \
    VITE_RABBITMQ_DASHBOARD_URL=$VITE_RABBITMQ_DASHBOARD_URL \
    VITE_REDIS_DASHBOARD_URL=$VITE_REDIS_DASHBOARD_URL \
    VITE_CMS_URL=$VITE_CMS_URL \
    VITE_CMS_API_URL=$VITE_CMS_API_URL \
    VITE_PIM_URL=$VITE_PIM_URL \
    VITE_PIM_API_URL=$VITE_PIM_API_URL \
    VITE_STOREFRONT_URL=$VITE_STOREFRONT_URL \
    VITE_STOREFRONT_API_URL=$VITE_STOREFRONT_API_URL

# Force production transforms for ALL tools (Vite, React, etc.)
RUN --mount=type=cache,target=/workspace/.nxcache,uid=1000,gid=1000 \
    NX_DAEMON=false NODE_ENV=production npx nx build ${APP} --configuration=${BUILD_CONFIGURATION} --verbose

FROM node:20-alpine AS node-runner
WORKDIR /app

# extra tooling
RUN apk add --no-cache bash curl libc6-compat

# avoid permission issues
RUN mkdir -p /app && chown -R node:node /app

ARG APP
ENV APP=${APP}

COPY --chown=node:node --from=builder /workspace/node_modules /app/node_modules
COPY --chown=node:node --from=builder /workspace/package.json /app/package.json
COPY --chown=node:node --from=builder /workspace/apps/${APP}/dist /app/dist

USER node
ENV NODE_ENV=production
CMD ["node", "dist/main.js"]

FROM nginx:1.29-alpine AS nginx-runner

# extra tooling
RUN apk add --no-cache bash curl libc6-compat

COPY --chown=node:node docker/nginx.conf /etc/nginx/conf.d/default.conf

ARG APP
ENV APP=${APP}

COPY --chown=node:node --from=builder /workspace/apps/${APP}/dist/ /usr/share/nginx/html/

FROM node:20-alpine AS ssr-runner
WORKDIR /app

# extra tooling
RUN apk add --no-cache bash curl libc6-compat

# avoid permission issues
RUN mkdir -p /app && chown -R node:node /app

ARG APP
ENV APP=${APP}

COPY --chown=node:node --from=builder /workspace/node_modules /app/node_modules
COPY --chown=node:node --from=builder /workspace/package.json /app/package.json
COPY --chown=node:node --from=builder /workspace/apps/${APP}/.output /app/.output

USER node
ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0 NITRO_PORT=3000
CMD ["node", ".output/server/index.mjs"]

FROM node:20-alpine AS script-runner
WORKDIR /app

# extra tooling
RUN apk add --no-cache bash curl libc6-compat postgresql-client

# avoid permission issues
RUN mkdir -p /app && chown -R node:node /app

ARG APP
ENV APP=${APP}

# copy runtime deps + built artifacts
COPY --chown=node:node --from=builder /workspace/node_modules /app/node_modules
COPY --chown=node:node --from=builder /workspace/package.json /app/package.json
COPY --chown=node:node --from=builder /workspace/apps/${APP}/dist /app/dist

# entry script
COPY --chown=node:node docker/db-migrate-entry.sh /app/db-migrate-entry.sh

USER node
ENV NODE_ENV=production
ENTRYPOINT ["bash", "/app/db-migrate-entry.sh"]