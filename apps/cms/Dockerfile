# syntax=docker/dockerfile:1.7
ARG NODE_IMAGE=node:20-bookworm-slim
ARG NGINX_IMAGE=nginx:1.29-bookworm

FROM ${NODE_IMAGE} AS deps
ARG APP_DIR=/home/node/app
USER root
RUN install -d -m 0755 -o node -g node "$APP_DIR" \
    && install -d -m 0755 -o node -g node /home/node/.npm /home/node/.nx-cache /home/node/.cache
WORKDIR $APP_DIR
USER node

ENV NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_PROGRESS=false

COPY --chown=node:node . .

RUN --mount=type=cache,id=npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --workspaces --include-workspace-root

FROM ${NODE_IMAGE} AS builder
ARG APP_DIR=/home/node/app
USER root
RUN install -d -m 0755 -o node -g node "$APP_DIR" \
    && install -d -m 0755 -o node -g node /home/node/.npm /home/node/.nx-cache /home/node/.cache
WORKDIR $APP_DIR
USER node

ENV NX_DAEMON=false \
    CI=true \
    NX_CACHE_DIRECTORY=/home/node/.nx-cache \
    XDG_CACHE_HOME=/home/node/.cache

ARG BASE_PATH=/
ENV VITE_BASE_PATH=${BASE_PATH}

COPY --chown=node:node --from=deps /app/node_modules ./node_modules
COPY --chown=node:node . .

RUN --mount=type=cache,target=/home/node/.nx-cache,uid=1000,gid=1000 \
    npx nx build cms --configuration=production --no-cloud --skip-nx-cache

FROM ${NGINX_IMAGE} AS runner
WORKDIR /usr/share/nginx/html

ARG BASE_PATH=/
ENV BASE_PATH=${BASE_PATH%/}/
ENV PORT=3000

RUN mkdir -p "/usr/share/nginx/html${BASE_PATH}"
COPY --chown=node:node --from=builder /app/apps/cms/dist/ "/usr/share/nginx/html${BASE_PATH}"

COPY --chown=node:node apps/cms/nginx.conf /etc/nginx/conf.d/default.conf

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

EXPOSE 3000
HEALTHCHECK --interval=60s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -fsS "http://localhost:${PORT}${BASE_PATH}" || exit 1

CMD ["nginx", "-g", "daemon off;"]

FROM ${NODE_IMAGE} AS dev
ARG APP_DIR=/home/node/app
USER root
RUN install -d -m 0755 -o node -g node "$APP_DIR" \
    && install -d -m 0755 -o node -g node /home/node/.npm /home/node/.nx-cache /home/node/.cache
WORKDIR $APP_DIR
USER node

ENV NODE_ENV=development \
    NX_DAEMON=false \
    CHOKIDAR_USEPOLLING=1 \
    CHOKIDAR_INTERVAL=300

ARG BASE_PATH=/
ENV VITE_BASE_PATH=${BASE_PATH}

COPY --chown=node:node . .
RUN --mount=type=cache,id=npm-cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --workspaces --include-workspace-root

COPY --chown=node:node apps ./apps
COPY --chown=node:node libs ./libs

COPY --chown=node:node apps/cms/dev-entry.sh /usr/local/bin/dev-entry.sh
RUN chmod +x /usr/local/bin/dev-entry.sh

EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/dev-entry.sh"]
