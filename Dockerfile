# syntax=docker/dockerfile:1.7-labs

FROM node:20-alpine AS base
WORKDIR /workspace

# extra tooling
RUN apk add --no-cache bash git openssh curl libc6-compat

# avoid permission issues
RUN mkdir -p /workspace && chown -R node:node /workspace
ENV NODE_ENV=development

COPY --chown=node:node package*.json nx.json tsconfig.base.json eslint.config.* ./
COPY --chown=node:node --parents apps/*/package.json libs/*/package.json ./

FROM base AS dev

USER node
RUN --mount=type=cache,target=/root/.npm \
    npm ci

USER root
COPY docker/cmd.nx.sh /usr/local/bin/cmd.nx
RUN chmod +x /usr/local/bin/cmd.nx
USER node

CMD ["bash", "-lc", "npm --version && node --version"]

FROM base AS builder
USER node

ENV NX_CACHE_DIRECTORY=/workspace/.nxcache
RUN mkdir -p "$NX_CACHE_DIRECTORY" && chown -R node:node "$NX_CACHE_DIRECTORY"

RUN --mount=type=cache,target=/root/.npm \
    --mount=type=cache,target=/workspace/.nxcache \
    npm ci

COPY --chown=node:node . .

ARG APP
ARG BUILD_CONFIGURATION=production
ENV NX_CACHE_DIRECTORY=/workspace/.nxcache

RUN --mount=type=cache,target=/workspace/.nxcache \
    npx nx build ${APP} --configuration=${BUILD_CONFIGURATION}

RUN npm prune --omit=dev

FROM node:20-alpine AS runner
WORKDIR /app
RUN apk add --no-cache bash curl libc6-compat

RUN mkdir -p /app && chown -R node:node /app


ARG APP
ENV APP=${APP}
ENV NODE_ENV=production

COPY --chown=node:node --from=builder /workspace/node_modules /app/node_modules
COPY --chown=node:node --from=builder /workspace/package.json /app/package.json
COPY --chown=node:node --from=builder /workspace/dist/apps/${APP} /app/dist
COPY --chown=node:node --from=builder --chmod=0755 /workspace/scripts /app/scripts

USER node
ENV NODE_ENV=production
CMD ["node", "dist/main.js"]

FROM nginx:1.27-alpine AS nginx-runner
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

ARG APP
ENV APP=${APP}

COPY --from=builder /workspace/dist/apps/${APP} /usr/share/nginx/html
