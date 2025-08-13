import { createEnv } from '@velo/helpers';

export const env = createEnv<
  readonly [
    'RABBITMQ_URL',
    'RABBITMQ_EXCHANGE',
    'RABBITMQ_QUEUE',
    'RABBITMQ_ROUTING_KEY',
    'STOREFRONT_API_BASE_URL',
    'STOREFRONT_API_TOKEN',
    'WORKER_PREFETCH'
  ]
>(process.env);
