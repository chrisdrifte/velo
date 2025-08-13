import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RabbitClient } from './RabbitClient.js';
import { connect } from 'amqplib';

// --- types used by the mock
type ConsumeMsg = {
  content: Buffer;
  properties: { contentType?: string };
} & Record<string, unknown>;

// Make this visible to tests so they can trigger the wrapped callback:
let consumeCallback:
  | ((m: ConsumeMsg | null) => Promise<void> | void)
  | undefined;

// --- amqplib mock ------------------------------------------------------------
const publishMock = vi.fn(() => true);
const waitForConfirmsMock = vi.fn(async () => {});
const prefetchMock = vi.fn(async () => {});
const assertExchangeMock = vi.fn(async () => ({
  exchange: 'ex',
  queue: '',
  messageCount: 0,
  consumerCount: 0,
}));
const confirmCloseMock = vi.fn(async () => {});

const confirmChannel = {
  publish: publishMock,
  waitForConfirms: waitForConfirmsMock,
  prefetch: prefetchMock,
  assertExchange: assertExchangeMock,
  close: confirmCloseMock,
};

const subPrefetchMock = vi.fn(async () => {});
const assertQueueMock = vi.fn(async () => ({
  queue: 'q',
  messageCount: 0,
  consumerCount: 0,
}));
const bindQueueMock = vi.fn(async () => {});
const ackMock = vi.fn(() => {});
const nackMock = vi.fn(() => {});
const subCloseMock = vi.fn(async () => {});

// IMPORTANT: capture the *wrapped* callback that RabbitClient passes into amqplib.
// Then tests can call `await consumeCallback!(msg)` to execute RabbitClient’s
// try/catch which calls `nack(false)`.
const consumeMock = vi.fn(
  async (
    _queue: string,
    cb: (m: ConsumeMsg | null) => Promise<void> | void
  ) => {
    consumeCallback = cb;
    return { consumerTag: 'ctag' };
  }
);

const subChannel = {
  prefetch: subPrefetchMock,
  assertQueue: assertQueueMock,
  bindQueue: bindQueueMock,
  consume: consumeMock,
  ack: ackMock,
  nack: nackMock,
  close: subCloseMock,
};

const connection = {
  createConfirmChannel: vi.fn(async () => confirmChannel),
  createChannel: vi.fn(async () => subChannel),
  on: vi.fn((_event: string, _handler: (...args: any[]) => void) => {}),
  close: vi.fn(async () => {}),
};

vi.mock('amqplib', () => ({
  connect: vi.fn(async () => connection),
}));

// -----------------------------------------------------------------------------

const URL = 'amqp://guest:guest@localhost:5672';

beforeEach(() => {
  vi.clearAllMocks();
  consumeCallback = undefined;
});

describe('RabbitClient', () => {
  it('connects once (idempotent)', async () => {
    const client = new RabbitClient(URL);
    await client.connect();
    await client.connect();

    expect(connect).toHaveBeenCalledTimes(1);
    expect(connection.createConfirmChannel).not.toHaveBeenCalled();
    expect(connection.createChannel).not.toHaveBeenCalled();
  });

  it('assertExchange uses a confirm channel and sets durable by default', async () => {
    const client = new RabbitClient(URL);
    await client.assertExchange({ exchange: 'cms.events', type: 'topic' });

    expect(connection.createConfirmChannel).toHaveBeenCalledTimes(1);
    expect(prefetchMock).toHaveBeenCalledWith(50, false);
    expect(assertExchangeMock).toHaveBeenCalledWith('cms.events', 'topic', {
      durable: true,
    });
  });

  it('assertQueueAndBind asserts queue with args and binds routing keys', async () => {
    const client = new RabbitClient(URL);

    await client.assertQueueAndBind(
      'storefront.page-published.v1',
      'cms.events',
      [
        {
          queue: 'storefront.page-published.v1',
          routingKey: 'cms.page.published.v1',
        },
      ],
      {
        durable: true,
        deadLetterExchange: 'cms.dlq',
        deadLetterRoutingKey: 'storefront.page-published.v1',
        messageTtl: 60000,
        maxPriority: 5,
      }
    );

    expect(connection.createChannel).toHaveBeenCalledTimes(1);
    expect(assertQueueMock).toHaveBeenCalledWith(
      'storefront.page-published.v1',
      {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': 'cms.dlq',
          'x-dead-letter-routing-key': 'storefront.page-published.v1',
          'x-message-ttl': 60000,
          'x-max-priority': 5,
        },
      }
    );
    expect(bindQueueMock).toHaveBeenCalledWith(
      'storefront.page-published.v1',
      'cms.events',
      'cms.page.published.v1'
    );
  });

  it('publishJson publishes JSON and waits for confirms', async () => {
    const client = new RabbitClient(URL);

    const payload = { hello: 'world' };
    await client.publishJson('cms.events', 'cms.page.published.v1', payload, {
      messageId: 'id-1',
      headers: { 'x-event-type': 'CmsPagePublished' },
    });

    expect(connection.createConfirmChannel).toHaveBeenCalledTimes(1);
    expect(publishMock).toHaveBeenCalledTimes(1);

    const call = publishMock.mock.calls[0];

    const [exchange, routingKey, body, options] = call as any;
    expect(exchange).toBe('cms.events');
    expect(routingKey).toBe('cms.page.published.v1');
    expect(Buffer.isBuffer(body)).toBe(true);
    expect(body.toString('utf8')).toBe(JSON.stringify(payload));
    expect(options).toMatchObject({
      persistent: true,
      contentType: 'application/json',
      messageId: 'id-1',
      headers: { 'x-event-type': 'CmsPagePublished' },
    });
    expect(waitForConfirmsMock).toHaveBeenCalledTimes(1);
  });

  it('consume parses JSON messages and provides ack/nack helpers', async () => {
    const client = new RabbitClient(URL);

    const received: any[] = [];
    await client.consume(
      'storefront.page-published.v1',
      async ({ body, ack }) => {
        received.push(body);
        ack();
      },
      { prefetch: 7 }
    );

    expect(subPrefetchMock).toHaveBeenCalledWith(7);

    const msg: ConsumeMsg = {
      content: Buffer.from(JSON.stringify({ a: 1 })),
      properties: { contentType: 'application/json' },
      fields: {},
    };

    // ✅ use the captured callback
    expect(typeof consumeCallback).toBe('function');
    consumeCallback!(msg);

    expect(ackMock).toHaveBeenCalledTimes(1);
    expect(received).toEqual([{ a: 1 }]);
  });

  it('consume nacks (no requeue) when handler throws', async () => {
    const client = new RabbitClient(URL);

    await client.consume('storefront.page-published.v1', async () => {
      throw new Error('boom');
    });

    const msg: ConsumeMsg = {
      content: Buffer.from(JSON.stringify({ a: 2 })),
      properties: { contentType: 'application/json' },
      fields: {},
    };

    await consumeCallback!(msg);

    expect(nackMock).toHaveBeenCalledWith(expect.any(Object), false, false);
  });

  it('close closes channels and connection', async () => {
    const client = new RabbitClient(URL);

    await client.publishJson('ex', 'key', { x: 1 });
    await client.assertQueueAndBind('q', 'ex', [
      { queue: 'q', routingKey: 'key' },
    ]);

    await client.close();

    expect(confirmCloseMock).toHaveBeenCalledTimes(1);
    expect(subCloseMock).toHaveBeenCalledTimes(1);
    expect(connection.close).toHaveBeenCalledTimes(1);
  });
});
