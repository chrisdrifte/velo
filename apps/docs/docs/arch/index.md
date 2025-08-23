---
sidebar_position: 3
---

# Architecture

The codebase is organised into a monorepo of apps and libs. Apps are buildable applications which are run within docker containers. Libs provide code that can be shared between apps.

## Apps

Relationships between apps and libs can be easily understood via their prefixes. For example, the "storefront" app is a frontend application; storefront-api is an http server; storefront-worker is a node application which consumes and emit events.

Velo maintains a simple dependency graph between services by enforcing a simple rule: two apps can only talk directly to each other if they share a prefix. For example, storefront can talk to storefront-api, but not cms-api. In order to move data from the cms to the storefront, it must be emitted as an event by cms-api, which is then picked up by storefront-worker.

This rule extends to storage services: all services share the same redis and postgres instances: however, they may only access tables and keys if they share a prefix. For example, storefront can acccess storefront_pages, but not cms_pages.

The only exception to this rule are services with the suffix "service". For example, product-data-service can be accessed freely. All "-service" apps are limited to providing read-only access to data.

## Libs

Libs contain code that is meant to be shared between apps. Nevertheless, a similar set of prefixes are used to organize libs. For example, the "i18n" lib contains the agnostic core functionality for internationalization; the "i18n-config" lib contains dev-editable config; "i18n-react" provides adaptors for using i18n features within the react framework; and "i18n-scripts" provides the source code for using i18n features within a command line interface.

# External dependencies

Some services are provided via a third-party vendor. Whenever possible, a vendor who provides an open-source, self-hosted version of their software is preferred, so that emulation within the development environment is not necessary.

External dependencies are found in the `/vendor` directory, often as git submodules, and are initialised and run seperately from the first-party code.