import { RabbitClient } from './classes/RabbitClient.js';
import { Topology } from './types/Topology.js';

export async function createRabbitClient(
  url: string,
  topology?: Topology
): Promise<RabbitClient> {
  const client = new RabbitClient(url);
  await client.connect();
  if (topology) {
    await client.assertExchange({
      durable: true,
      ...topology,
    });
  }
  return client;
}
