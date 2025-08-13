import './instrument';

import { RabbitClient } from '@velo/rabbitmq';
import { StorefrontApiClient } from './classes/StorefrontApiClient.js';
import { env } from './env.js';
import { startConsumer } from './helpers/startConsumer.js';

async function bootstrap() {
  const rabbitUrl = env.required('RABBITMQ_URL');
  const exchange = env.required('RABBITMQ_EXCHANGE');
  const queue = env.required('RABBITMQ_QUEUE');
  const routingKey = env.required('RABBITMQ_ROUTING_KEY');
  const prefetch = Number(env.required('WORKER_PREFETCH'));
  const apiBase = env.required('STOREFRONT_API_BASE_URL');
  const apiToken = env.optional('STOREFRONT_API_TOKEN');

  const rabbit = new RabbitClient(rabbitUrl);
  await rabbit.connect();
  console.log('[bootstrap] connected to RabbitMQ');

  const api = new StorefrontApiClient(apiBase, apiToken);

  const apiReady = await api.healthCheck();
  if (!apiReady) {
    throw new Error('storefront-api health check failed');
  }
  console.log('[bootstrap] storefront-api is reachable');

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
