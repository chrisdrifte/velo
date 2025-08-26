import { RabbitClient } from '@velo/rabbitmq';
import { StorefrontApiClient } from './classes/StorefrontApiClient.js';
import express from 'express';
import { nodeEnv } from '@velo/env';
import { startConsumer } from './helpers/startConsumer.js';

async function bootstrap() {
  const rabbitUrl = nodeEnv('RABBITMQ_URL_SECRET');

  const exchange = 'cms.events';
  const queue = 'storefront-worker.cms';
  const routingKey = 'cms.#';

  const prefetch = 16;
  const apiBase = nodeEnv('STOREFRONT_API_URL_INTERNAL');
  const apiToken = undefined;

  const app = express();
  const port = Number(nodeEnv('PORT') ?? 3000);

  let ready = false;

  app.get('/', (_req, res) =>
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'starting' }),
  );

  const server = app.listen(port, () => {
    console.info(`[http] listening on http://0.0.0.0:${port}`);
  });
  // ------------------------------------------

  const rabbit = new RabbitClient(rabbitUrl);
  await rabbit.connect();
  console.info('[bootstrap] connected to RabbitMQ');

  const api = new StorefrontApiClient(apiBase, apiToken);

  const stopConsuming = await startConsumer({
    rabbit,
    exchange,
    queue,
    routingKey,
    prefetch,
    api,
  });

  // Mark as ready only once consumer is set up
  ready = true;

  const shutdown = async () => {
    console.info('[bootstrap] shutting down...');
    try {
      await stopConsuming();
    } catch {
      // do nothing
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  console.info('[bootstrap] storefront-worker started');
}

bootstrap().catch((err) => {
  console.error('[bootstrap] fatal', err);
  process.exit(1);
});
