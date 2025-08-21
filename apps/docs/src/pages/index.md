---
title: Welcome
---

# Velo

Welcome to velo! Get started by [taking a look at the storefront](http://velo.localhost/), managing content via the [cms](http://cms.velo.localhost/), or editing product data with the [pim](http://pim.velo.localhost).

## Getting around

In velo, most of the pages, tools, and dashboards follow a simple naming scheme: for example, the docs are available at <http://docs.velo.localhost/>, you can browse the database at <http://postgres.velo.localhost/>, and view the cms api at <http://cms-api.velo.localhost>. You'll discover more as you explore.

As a general rule, every service has a web dashboard you can use to interact with it. You can interact with apis via swagger at the `/swagger` endpoint, eg. <http://cms-api.velo.localhost/swagger>.

### Scripts

#### NPM

Common tasks are generally available as `npm` scripts.

NPM Script      | Description
--------------- | -----------------------------------------------------------
`npm start`     | Start all services in prod mode
`npm run build` | Rebuild docker services (eg. after installing new packages)
`npm run dev`   | Start all services in dev mode
`npm run qa`    | Run linting, typechcking, and tests
`npm run sync`  | Synchronise code (eg. after importing a new package)

See `package.json` for more.

#### NX

Additionally, each app and library has a small number of associated scripts that can be run via `nx`. For example, `npx nx test cms` is useful if you only want to run tests for a single service.

NX Script                        | Description
-------------------------------- | ------------------------------------------
`npx nx graph`                   | View all projects and their relationships
`npx nx storybook internal-ui`   | Start the internal-ui storybook instance
`npx nx storybook storefront-ui` | Start the storefront-ui storybook instance

To view the scripts for a certain app or lib, use `npx nx show project <project-name>`.

### Config

All dev config is located at `.env`, which is a useful way to discover the urls, credentials, and other information about the dev environment.

## Project philosophy

### The rules of apps

The codebase is organised into a monorepo of apps and libs. Apps are buildable applications which are run within docker containers. Libs provide code that can be shared between apps.

Relationships between apps and libs can be easily understood via their prefixes. For example, the "storefront" app is a frontend application; storefront-api is an http server; storefront-worker is a node application which consumes and emit events.

Velo maintains a simple dependency graph between services by enforcing a simple rule: two apps can only talk directly to each other if they share a prefix. For example, storefront can talk to storefront-api, but not cms-api. In order to move data from the cms to the storefront, it must be emitted as an event by cms-api, which is then picked up by storefront-worker.

This rule extends to storage services: all services share the same redis and postgres instances: however, they may only access tables and keys if they share a prefix. For example, storefront can acccess storefront_pages, but not cms_pages.

The only exception to this rule are services with the suffix "service". For example, product-data-service can be accessed freely. All "-service" apps are limited to providing read-only access to data.

### The rules of libs

Libs contain code that is meant to be shared between apps. Nevertheless, a similar set of prefixes are used to organize libs. For example, the "i18n" lib contains the agnostic core functionality for internationalization; the "i18n-config" lib contains dev-editable config; "i18n-react" provides adaptors for using i18n features within the react framework; and "i18n-scripts" provides the source code for using i18n features within a command line interface.

## The velo manifest

1. Use one name for one thing; two names for two things
2. Abstraction is a last resort
3. Verbose yet simple beats short yet complex
4. Deleting code is better than writing it
5. High space complexity / low time complexity
6. Write a small number of black box tests, then add another after every bugfix
7. Keep magic to a minimum
8. The longer the cache ttl, the easier it must be to clear
9. Features, tests, and documentation live in the same PR
10. Don't be afraid to refactor
