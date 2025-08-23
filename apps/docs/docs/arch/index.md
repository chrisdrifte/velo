---
sidebar_position: 2
---

# Architecture

## Project structure

Velo is an [nx monorepo](https://nx.dev/) that uses [vite](https://vite.dev/) for
client bundling, and [webpack](https://webpack.js.org/) for server builds. Whenever
possible, esm bundles are preferred over commonjs.

## Infrastructure

### [Traefik](http://traefik.velo.localhost/)

Reverse proxy/ingress for development environment.

### [Postgres](http://postgres.velo.localhost/)

SQL database. Used by api services to store long-lived data.

```env
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=velo
POSTGRES_USER=velo
POSTGRES_PASSWORD_SECRET=velo
```

Data is seeded automatically during start up. Seed data is defined in `/apps/db/src/seed`.

Migrations are handled by adding data to `/apps/db/src/migrations` and then
running `npm run db-migrate`.

Reset the database to the default seeded state with
`npm run db-reset`.

### [RabbitMQ](http://rabbitmq.velo.localhost/)

Events broker. Used by api services to talk to one another in a decoupled manner.

```env
RABBITMQ_DEFAULT_USER=velo
RABBITMQ_DEFAULT_PASS_SECRET=velo
RABBITMQ_URL_SECRET=amqp://velo:velo@rabbitmq:5672
```

### [Redis](http://redis.velo.localhost/)

Cache. Used by api services to store short-lived data.

```env
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_URL=redis://redis:6379
```
