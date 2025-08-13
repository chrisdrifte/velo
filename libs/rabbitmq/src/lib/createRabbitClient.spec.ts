import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Topology } from './types/Topology.js';

// Mock the RabbitClient class used by the factory
vi.mock('./classes/RabbitClient.js', () => {
  const instances: any[] = [];

  class MockRabbitClient {
    public url: string;
    // instance spies
    connect = vi.fn(async () => {});
    assertExchange = vi.fn(async (_topology: any) => {});

    constructor(url: string) {
      this.url = url;
      instances.push(this);
    }
  }

  // attach a handle so tests can inspect created instances
  (MockRabbitClient as any).__instances = instances;

  return {
    __esModule: true,
    RabbitClient: MockRabbitClient,
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules(); // reset ESM module cache between tests
});

describe('createRabbitClient', () => {
  it('creates a client with the given URL and calls connect (no topology)', async () => {
    const { createRabbitClient } = await import('./createRabbitClient.js');
    const { RabbitClient } = await import('./classes/RabbitClient.js');

    const url = 'amqp://guest:guest@localhost:5672';
    const client = await createRabbitClient(url);

    const instances = (RabbitClient as any).__instances as any[];
    expect(instances.length).toBe(1);
    const inst = instances[0];

    // same instance returned
    expect(client).toBe(inst);
    // constructed with the correct URL
    expect(inst.url).toBe(url);
    // connect called once
    expect(inst.connect).toHaveBeenCalledTimes(1);
    // no exchange assertion when topology omitted
    expect(inst.assertExchange).not.toHaveBeenCalled();
  });

  it('asserts exchange when topology is provided (durable merged)', async () => {
    const { createRabbitClient } = await import('./createRabbitClient.js');
    const { RabbitClient } = await import('./classes/RabbitClient.js');

    const url = 'amqp://guest:guest@localhost:5672';
    const topology: Topology = {
      exchange: 'cms.events',
      type: 'topic',
      durable: false,
    };

    const client = await createRabbitClient(url, topology);

    const instances = (RabbitClient as any).__instances as any[];
    expect(instances.length).toBe(1);
    const inst = instances[0];

    expect(client).toBe(inst);
    expect(inst.connect).toHaveBeenCalledTimes(1);
    // factory does: { durable: true, ...topology } → topology (false) wins
    expect(inst.assertExchange).toHaveBeenCalledTimes(1);
    expect(inst.assertExchange).toHaveBeenCalledWith({
      exchange: 'cms.events',
      type: 'topic',
      durable: false,
    });
  });
});
