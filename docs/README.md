# Velo

Welcome to velo! Get started by [taking a look at the storefront](http://velo.localhost/), managing content via the [cms](http://cms.velo.localhost/), or editing product data with the [pim](http://pim.velo.localhost).

## What is Velo?

Velo is a toy project by [@chrisdrifte](https://github.com/chrisdrifte), which aims to build all the features of an ecommerce platform capable of serving 1MM+ requests per day for a 3MM+ list of products.

The goal is to find simple solutions to real world problems, as well as experiment with new techniques unencumbered by legacy systems. 

Goal features:

- 10+ languages
- Integrated analytics, feature flags, ab tests
- <1 second page load on homepage, PDP, and SRP
- Outstanding developer experience

## Project Structure

### Core

| Storefront                                                   | Checkout                                                   | Account                                                          | Order Tracking                                                   | CMS                                                       | PIM                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| [Frontend (SSR)](http://velo.localhost/)                     | [Frontend (CSR)](http://checkout.velo.localhost/)          | [Frontend (CSR + Customer Auth)](http://account.velo.localhost/) | [Frontend (CSR)](http://order-tracking.velo.localhost/)          | [Frontend (CSR + Admin Auth)](http://cms.velo.localhost/) | [Frontend (CSR + Admin Auth)](http://pim.velo.localhost/) |
| [API (NestJS)](http://storefront-api.velo.localhost/swagger) | [API (NestJS)](http://checkout-api.velo.localhost/swagger) | [API (NestJS)](http://account-api.velo.localhost/swagger)        | [API (NestJS)](http://order-tracking-api.velo.localhost/swagger) | [API (NestJS)](http://cms-api.velo.localhost/swagger)     | [API (NestJS)](http://pim-api.velo.localhost/swagger)     |

### Auth

| Auth                                                                      | Description                                    |
| ------------------------------------------------------------------------- | ---------------------------------------------- |
| [Customer Auth (NestJS)](http://customer-auth-api.velo.localhost/swagger) | Register and authenticate customer credentials |
| [Admin Auth (NestJS)](http://admin-auth-api.velo.localhost/swagger)       | Authenticate employee credentials              |

### Read-only

| Services                                                                      | Description                                           |
| ----------------------------------------------------------------------------- | ----------------------------------------------------- |
| [Customer Data Service (NestJS)](http://product-data-service.velo.localhost)  | Projection of customer data                           |
| [Product Data Service (NestJS)](http://product-data-service.velo.localhost)   | Projection of product data                            |
| [Order Tracking Service (NestJS)](http://product-data-service.velo.localhost) | Projection of product data, order data, customer data |

### Internal Infrastructure

| Infra                                      | Description      |
| ------------------------------------------ | ---------------- |
| [Traefik](http://traefik.velo.localhost)   | Reverse proxy    |
| [Postgres](http://postgres.velo.localhost) | Long lived data  |
| [Redis](http://redis.velo.localhost)       | Short lived data |
| [RabbitMQ](http://rabbitmq.velo.localhost) | Events broker    |

### External Infrastructure

| Vendor                                               | Description                 |
| ---------------------------------------------------- | --------------------------- |
| [Plausible](http://plausible.velo.localhost)         | Privacy-first user tracking |
| [Sentry](http://sentry.velo.localhost)               | Error monitoring            |
| [Growthbook](http://growthbook.velo.localhost)       | Feature flags               |
| [Elasticsearch](http://elasticsearch.velo.localhost) | Search engine               |

## Scripts

### NPM

Common tasks are generally available as `npm` scripts.

| NPM Script      | Description                                                 |
| --------------- | ----------------------------------------------------------- |
| `npm start`     | Start all services in prod mode                             |
| `npm run dev`   | Start all services in dev mode                              |
| `npm run qa`    | Run linting, typechcking, and tests                         |
| `npm run build` | Rebuild docker services (eg. after installing new packages) |
| `npm run sync`  | Synchronise code (eg. after importing a new package)        |

See `package.json` for more.

### NX

Additionally, each app and library has a small number of associated scripts that can be run via `nx` . For example, `npx nx test cms` is useful if you only want to run tests for a single service.

| NX Script                        | Description                                |
| -------------------------------- | ------------------------------------------ |
| `npx nx graph`                   | View all projects and their relationships  |
| `npx nx storybook internal-ui`   | Start the internal-ui storybook instance   |
| `npx nx storybook storefront-ui` | Start the storefront-ui storybook instance |

To view the scripts for a certain app or lib, use `npx nx show project <project-name>` .

## Config

All dev config is located at `.env.dev.local` , which is a useful way to discover the urls, credentials, and other information about the dev environment.
