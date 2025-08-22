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

## Getting around

In velo, most of the pages, tools, and dashboards follow a simple naming scheme: for example, the docs are available at http://docs.velo.localhost/, you can browse the database at http://postgres.velo.localhost/, and view the cms api at http://cms-api.velo.localhost. You'll discover more as you explore.

As a general rule, every service has a web dashboard you can use to interact with it. You can interact with apis via swagger at the `/swagger` endpoint, eg. http://cms-api.velo.localhost/swagger.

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

Additionally, each app and library has a small number of associated scripts that can be run via `nx`. For example, `npx nx test cms` is useful if you only want to run tests for a single service.

| NX Script                        | Description                                |
| -------------------------------- | ------------------------------------------ |
| `npx nx graph`                   | View all projects and their relationships  |
| `npx nx storybook internal-ui`   | Start the internal-ui storybook instance   |
| `npx nx storybook storefront-ui` | Start the storefront-ui storybook instance |

To view the scripts for a certain app or lib, use `npx nx show project <project-name>`.

---

## Config

All dev config is located at `.env`, which is a useful way to discover the urls, credentials, and other information about the dev environment.
