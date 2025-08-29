# Architecture

Velo's architecture aims to consist of simple, reuseable patterns that allow for
easy comprehension. The core pattern is

![Architecture](./architecture.png)

| Element            | Description                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**       | A react app which may use SSR or CSR, providing the interface which users interact with in order to use the service.                                    |
| **API**            | A nestjs app which supplies a REST API. Allows both the frontend and worker to read and update data in storage. May emit messages to the events broker. |
| **Worker**         | A node app which consumes messages from events, calling the api as necessary.                                                                           |
| **Storage**        | Any number of postgres databases, redis instances, or other persistent data layers.                                                                     |
| **Events**         | An events broker, which receives messages from the api, and sends messages to the worker.                                                               |
| **Other services** | All services that live outside the current service domain.                                                                                              |

Most services have a domain prefix, which binds them to reading, writing, and connecting only to other elements that share that prefix.

### Example

Elements with the prefix `cms` handle all functionality related to the content management system.

- `cms` is the csr frontend application
- `cms-api` is the nestjs api, which reads and updates the database and emits a "publish" event
- `cms_pages` is the table in the database that holds cms page data

Elements with the prefix `storefront` handle all functionality related to browsing the shop.

- `storefront` is the ssr frontend application
- `storefront-api` is the nestjs api which reads and updates the database
- `storefront-worker` listens for the "publish" event
- `storefront_pages` is the table in the database that holds storefront page data

<br />

![Architecture](./architecture-example.png)

<br />

This structure applies the following rules:

- Services with different prefixes cannot access each other directly
- Atomic and/or synchronous updates only occur within a single domain
- The same data (in this case, page data) is duplicated across services

### Why doesn't storefront api access cms_pages directly?

This would violate the first rule: services can only access data that belongs to them. Maintaining seperation has several benefits: first, data models can be simpler, as they serve a narrower set of requirements; and second, cms and storefront remain decoupled - keeping our dependency tree simple and easy to understand.

Note that this _isn't_ a microservices architecture - `cms_pages` and `storefront_pages` live in the same postgres database. Access to the tables is enforced simply by convention.

### Why does `storefront-worker` exist, but `cms-worker` doesn't?

The storefront must receive "publish" events in order to update `storefront_pages` with new page data. A worker is required to receive events. `cms` does not need to receive any events, therefore has no need of a worker. Emitting the "publish" event is handled directly within `cms-api`.

### Can I ever break these rules?

No. These conventions are the backbone of the architectural system: breaking them, even when technically possible, is absolutely not permitted.

However, within these rules is a huge amount of flexibiliy. Notice how `storefront` is an ssr app -- which is necessary for SEO purposes -- but we are not required to deal with this extra complexity in the `cms`, in which a csr app is sufficient. And it would be easy, in the future, to make changes to the cms data model - or even move it to a different storage system entirely - without any risk to storefront functionality.

### What about shared services?

Shared services can and do exist. For example, the `product-data-service` can be accessed by any `storefront` or `cms` service. However, all shared services are **read-only**. Services can only trigger updates to other services asynchronously via the events broker.

### What if I need an atomic/synchronous update between two services?

Either the feature implementation should be moved wholly into one or othe other service, or a new service should be created that can contain the atomic update.

For example, imagine we create `customer` app, which holds customer data, and an `order` app, which performs purchases. When a customer buys a product, the `orders` app needs to have the customer address in order to complete the purchase. We might create a `customer_address` table and an `order_address` table, and then a `CustomerAddressUpdated` event to sync data between them. But what if the customer changes their address, and then immediately makes an order - before the event has been processed? Their order will be sent to the wrong address.

In this case, perhaps the signle source of truth for customer addresses could be moved wholly into the `order` app.

Alterntively, it might be better to have a `checkout` app, which handles everything within one domain. The customer address can be updated synchronously, ensuring that it is always up to date before an order is attached to it.

This is an illustrative example: the actual implementation of this functionality in velo may differ. But it's good to understand that our service domains are NOT business domains. Boundaries between domains are decided by the need for atomic/sychronous updates, not whether the features are conceptually related from a business perspective.
