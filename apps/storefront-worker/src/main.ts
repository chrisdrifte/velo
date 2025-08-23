import { RabbitClient } from '@velo/rabbitmq';
import { StorefrontApiClient } from './classes/StorefrontApiClient.js';
import { nodeEnv } from '@velo/env';
import { startConsumer } from './helpers/startConsumer.js';

async function bootstrap() {
  const rabbitUrl = nodeEnv('RABBITMQ_URL_SECRET');
  const exchange = 'cms.events';
  const queue = 'storefront-worker.cms-page-published.v1';
  const routingKey = 'cms.page.published.v1';
  const prefetch = 16;
  const apiBase = nodeEnv('STOREFRONT_API_URL_INTERNAL');
  const apiToken = undefined;

  const rabbit = new RabbitClient(rabbitUrl);
  await rabbit.connect();
  console.log('[bootstrap] connected to RabbitMQ');

  const api = new StorefrontApiClient(apiBase, apiToken);

  const stopConsuming = await startConsumer({
    rabbit,
    exchange,
    queue,
    routingKey,
    prefetch,
    api,
  });

  const shutdown = async () => {
    console.log('[bootstrap] shutting down...');
    await stopConsuming().catch(() => undefined);
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  console.log('[bootstrap] storefront-worker started');
}

bootstrap().catch((err) => {
  console.error('[bootstrap] fatal', err);
  process.exit(1);
});
