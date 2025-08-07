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

RUN NX_DAEMON=false VITE_BASE_PATH=$BASE_PATH npx nx build cms --no-cloud --skip-nx-cache

FROM nginx:1.29-alpine

ARG BASE_PATH
ENV BASE_PATH=$BASE_PATH

COPY --from=builder /app/apps/cms/dist /tmp/dist

RUN mkdir -p "/usr/share/nginx/html${BASE_PATH}" \
    && cp -r /tmp/dist/* "/usr/share/nginx/html${BASE_PATH}"

COPY apps/cms/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
