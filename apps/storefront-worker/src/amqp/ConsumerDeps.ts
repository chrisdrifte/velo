import { RabbitClient } from '@velo/rabbitmq';
import { StorefrontApiClient } from '../infra/StorefrontApiClient.js';

export type ConsumerDeps = {
  rabbit: RabbitClient;
  exchange: string;
  queue: string;
  routingKey: string;
  prefetch: number;
  api: StorefrontApiClient;
};
