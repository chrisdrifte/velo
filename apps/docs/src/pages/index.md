---
id: welcome
title: Welcome
slug: /
sidebar_position: 1
---

# Velo

Welcome to velo! Get started by [taking a look at the storefront](http://velo.localhost/), managing content via the [cms](http://cms.velo.localhost/), or editing product data with the [pim](http://pim.velo.localhost).

To understand the why behind the how, check out the [project philosophy](/philosophy).

---

## Project Structure

<br />

### Core

| Storefront                                                   | Checkout                                                   | Account                                                          | Order Tracking                                                   | CMS                                                       | PIM                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| [Frontend (SSR)](http://velo.localhost/)                     | [Frontend (CSR)](http://checkout.velo.localhost/)          | [Frontend (CSR + Customer Auth)](http://account.velo.localhost/) | [Frontend (CSR)](http://order-tracking.velo.localhost/)          | [Frontend (CSR + Admin Auth)](http://cms.velo.localhost/) | [Frontend (CSR + Admin Auth)](http://pim.velo.localhost/) |
| [API (NestJS)](http://storefront-api.velo.localhost/swagger) | [API (NestJS)](http://checkout-api.velo.localhost/swagger) | [API (NestJS)](http://account-api.velo.localhost/swagger)        | [API (NestJS)](http://order-tracking-api.velo.localhost/swagger) | [API (NestJS)](http://cms-api.velo.localhost/)            | [API (NestJS)](http://pim-api.velo.localhost/)            |

<br />

### Auth

| Auth                                                                      | Description                                    |
| ------------------------------------------------------------------------- | ---------------------------------------------- |
| [Customer Auth (NestJS)](http://customer-auth-api.velo.localhost/swagger) | Register and authenticate customer credentials |
| [Admin Auth (NestJS)](http://admin-auth-api.velo.localhost/swagger)       | Authenticate employee credentials              |

<br />

### Read-only

| Services                                                                      | Description                                           |
| ----------------------------------------------------------------------------- | ----------------------------------------------------- |
| [Customer Data Service (NestJS)](http://product-data-service.velo.localhost)  | Projection of customer data                           |
| [Product Data Service (NestJS)](http://product-data-service.velo.localhost)   | Projection of product data                            |
| [Order Tracking Service (NestJS)](http://product-data-service.velo.localhost) | Projection of product data, order data, customer data |

<br />

### Internal Infrastructure

| Infra                                      | Description      |
| ------------------------------------------ | ---------------- |
| [Traefik](http://traefik.velo.localhost)   | Reverse proxy    |
| [Postgres](http://postgres.velo.localhost) | Long lived data  |
| [Redis](http://redis.velo.localhost)       | Short lived data |
| [RabbitMQ](http://rabbitmq.velo.localhost) | Events broker    |

<br />

### External Infrastructure

| Vendor                                               | Description                 |
| ---------------------------------------------------- | --------------------------- |
| [Plausible](http://plausible.velo.localhost)         | Privacy-first user tracking |
| [Sentry](http://sentry.velo.localhost)               | Error monitoring            |
| [Growthbook](http://growthbook.velo.localhost)       | Feature flags               |
| [Elasticsearch](http://elasticsearch.velo.localhost) | Search engine               |

---

## Scripts

### NPM

Common tasks are generally available as `npm` scripts.

| NPM Script      | Description                                                 |
| --------------- | ----------------------------------------------------------- |
| `npm start`     | Start all services in prod mode                             |
| `npm run build` | Rebuild docker services (eg. after installing new packages) |
| `npm run dev`   | Start all services in dev mode                              |
| `npm run qa`    | Run linting, typechcking, and tests                         |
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

---

## Config

All dev config is located at `.env` , which is a useful way to discover the urls, credentials, and other information about the dev environment.
