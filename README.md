# Velo

Velo is a full stack e-commerce platform focused on performance and long-term
maintainability.

# Requirements

- Node v20
- Docker v28

# Installation

Clone the repo and run

```sh
nvm use
npm ci
npm run init
```

Then navigate to [`http://dev.shopvelo.io:3000`](http://dev.shopvelo.io:3000).

> [!TIP]
> You can check the status of your services with `npm run healthcheck`

# Scripts

| Command        | Description                                        |
| -------------- | -------------------------------------------------- |
| `npm run init` | Initialize a fresh environment and run in dev mode |
| `npm start`    | Run Velo in production mode                        |
| `npm run dev`  | Run Velo in dev mode                               |

### Troubleshooting

| Command               | Description                                                      |
| --------------------- | ---------------------------------------------------------------- |
| `npm run healthcheck` | Get health status of all endpoints                               |
| `npm run qa`          | Run all checks and tests, including e2e tests                    |
| `npm run cleanup`     | Reset permissions and delete untracked files except node_modules |
| `npm run autofix`     | Attempt to fix common issues in the developer environment        |
| `npm run db-migrate`  | Run database migrations                                          |

> [!WARNING] > `npm run autofix` is designed to bring your environment back into
> a working state. Any changes will be stashed and you will be switched to the
> "main" branch.

See [package.json](./package.json) for more scripts.

# Apps

The platform consists of a variety of [apps](./apps).

### [Storefront](./apps/storefront)

- http://dev.shopvelo.io:3000/

The webshop, in which users can discover products and make purchases. It
supports localization (language and currency), feature flags, and dynamic
content, with a focus on delivering optimal ux, performance, and seo.

The homepage, SRP, PLP, PDP, and other similar pages are all part of this app.

### [Account](./apps/account)

- http://dev.shopvelo.io:3000/account/

The account interface, in which authenticated users can view past orders and
modify current ones, as well as update their customer details.

### [CMS](./apps/cms/)

- http://dev.shopvelo.io:3000/cms/
- http://dev.shopvelo.io:3000/cms-api/
- http://dev.shopvelo.io:3000/cms-api/swagger

Webshop content is managed via the CMS, including pages, images, menus, and so
on. Content managers can build pages via a drag and drop interface with a live
preview, as well as view metrics for the currently published page.

### [PIM](./apps/pim)

- http://dev.shopvelo.io:3000/pim/
- http://dev.shopvelo.io:3000/pim-api/swagger

Product information is managed via the PIM, including product data, images,
and prices.

# Integrations

All core integrations will be open source and self-hosted, including:

| Command       | Description                        | URL                                |
| ------------- | ---------------------------------- | ---------------------------------- |
| Elasticsearch | Search functionality (non webshop) |                                    |
| Growthbook    | Feature flags and experiments      |                                    |
| Metabase      | BI reports and advanced analytics  |                                    |
| Plausible     | Webshop usage analytics            | http://plausible.shopvelo.io:9999/ |
| Puck          | Content Editor                     |                                    |
| Sentry        | Error monitoring                   | http://sentry.shopvelo.io:9000/    |

# Tooling

### Traefik

- http://dev.shopvelo.io:8080/

### RabbitMQ

- http://rabbitmq.shopvelo.io:15672

### Redis

- http://rabbitmq.shopvelo.io:6379

# Tech stack

Velo aims to deliver a clean architecture with a focused yet modern tech stack.

- Frontend: Tanstack Start/Router/Query, TailwindCSS, Preline
- API: NestJS
- Infra: Github, Docker, Terraform
- Code: git, npm, nx, vite, typescript, esm
- DB: postgres, redis
- Storage: imgproxy, google cloud storage
- Events: RabbitMQ
- Docs: Storybook, OpenAPI/Swagger
- Test: Playwright, Loki, vitest
- Logs: Sentry

# I18n

Translations should live close to the files in which they are consumed, eg.

```txt
components/
├── Button/
│ ├── Button.tsx
│ ├── Button.en.json
│ └── Button.es.json
```

A translation file should be a simple object of key-value pairs.

```json
{
  "text": "Click me"
}
```

## Usage in the client

Run `npm run sync` to generate custom i18n hooks.

```tsx
import { useButtonDict } from './useButtonDict.gen'; // auto generated

export function Button() {
  const d = useButtonDict();
  return <button>{d('text')}</button>;
}
```

Set the language (and other localization values) with `I18nProvider`.

```tsx
export function App() {
  return (
    <I18nProvider language="es" ...>
      <Button />
    </I18nProvider>
  );
}
```

## Usage on the server

When bundle size is not a concern, translations can be imported directly from
`@velo/i18n`.

```ts
import { i18n } from '@velo/i18n';

const buttonText = i18n.en.components.Button.text; // returns "Click me"
```

This will load _all_ the translations in the source code for that language, so
do not use this for customer-facing applications in the client.

## Syncing translations

If you edit translations in `Button.en.json`, run `nx sync-up i18n-scripts` to
automatically sync your changes to the merged i18n data file.

## Adding a new language

You can add a new language by creating a new merged translations file in
`/libs/i18n/src/data/` and running `nx sync-down i18n-scipts`. This will
automatically create matching source files throughout the repo.

This approach can also be used to update translations in source files in bulk.

# Tracking

Privacy-first tracking of all users is provided by plausible, which does not
require user consent. However, other tracking systems can be easily be
integrated.

Tracking events are decoupled from tracking services. The UI emits events, and
tracking services subscribe to them.

```tsx
// define tracking events in @velo/tracker
export type EventMap = {
  // eventName: eventData
  buttonClick: { id: string };
};

// components emit tracking events
function Component() {
  const tracker = useTracker({ consent: true });

  return (
    <Button onClick={() => tracker.emit('buttonClick', { id: 'example' })}>
      Click me
    </Button>
  );
}

// tracking services listen to events and pass them on
tracker.track('buttonClick', (eventData) => {
  plausible('customButtonClick', { props: { id: eventData.id } });
});
```

Sometimes, tracking services need extra data that doesn't really fit into the
main purpose of the component that emits the event. Rather than drill data
just for analytics, it can be provided as contextual data.

```tsx
// a provider is needed to hold the contextual data
function App() {
  return (
    <TrackingProvider>
      <PageComponent />
      <SomeOtherComponent />
    </TrackingProvider>
  );
}

// provide contextual data wherever makes sense
// but do so sparingly - it is a global object, so avoid conflicts
function PageComponent() {
  const tracker = useTracker({ consent: true });

  useEffect(() => {
    tracker.addContext('page', { url: window.location.href });
  }, [tracker]);
}

function SomeOtherComponent() {
  const tracker = useTracker({ consent: true });

  return (
    <Button onClick={() => tracker.emit('buttonClick', { id: 'example' })}>
      Click me
    </Button>
  );
}

// contextual data is available to all events
tracker.track('buttonClick', (eventData, contextualData) => {
  plausible('customButtonClick', {
    props: {
      id: eventData.id,
      url: contextualData.page.url as string,
    },
  });
});
```
