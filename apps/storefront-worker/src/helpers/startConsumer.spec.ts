import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sha256Hex, stableStringify } from '@velo/helpers';

import type { CmsPagePublishedV1Schema } from '@velo/cms-events';
import { startConsumer } from './startConsumer.js';

type HandlerArg = {
  body: unknown;
  ack: () => void;
  nack: (requeue?: boolean) => void;
};

function makeRabbitMock() {
  let savedHandler: ((msg: HandlerArg) => Promise<void>) | undefined;

  return {
    api: {
      assertExchange: vi.fn(async () => {}),
      assertQueueAndBind: vi.fn(async () => {}),
      consume: vi.fn(
        async (_queue: string, handler: (m: HandlerArg) => Promise<void>) => {
          savedHandler = handler;
          return 'ctag-1';
        },
      ),
      close: vi.fn(async () => {}),
    },
    get handler() {
      if (!savedHandler) throw new Error('handler not set');
      return savedHandler;
    },
  };
}

async function makeEvent(
  overrides: Partial<CmsPagePublishedV1Schema> = {},
): Promise<CmsPagePublishedV1Schema> {
  const base = {
    type: 'CmsPagePublished@v1' as const,
    eventId: '11111111-1111-4111-8111-111111111111',
    name: 'About',
    data: {
      content: [
        { type: 'HeadingBlock', props: { children: 'Hello', id: 'h1' } },
      ],
      root: {},
    },
    routes: [
      { language: 'en-GB', path: '/About' },
      { language: 'de-DE', path: '/Über/Uns' },
    ],
    publishedAt: '2025-08-12T16:45:00Z',
    occurredAt: '2025-08-12T16:45:01Z',
  };

  const payload = { ...base, ...overrides };
  const hashInput = {
    name: payload.name,
    data: payload.data as Record<string, unknown>,
    routes: payload.routes as unknown[],
  };
  const contentHash = await sha256Hex(stableStringify(hashInput));

  return { ...payload, contentHash };
}

describe('startConsumer', () => {
  let rabbit: ReturnType<typeof makeRabbitMock>;
  let api: { insertPages: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    rabbit = makeRabbitMock();
    api = { insertPages: vi.fn(async () => ({ inserted: 2, skipped: 0 })) };
  });

  it('acks on successful processing and calls insertPages', async () => {
    const stop = await startConsumer({
      rabbit: rabbit.api as any,
      exchange: 'cms.events',
      queue: 'q',
      routingKey: 'cms.page.published.v1',
      prefetch: 5,
      api: api as any,
    });

    const ack = vi.fn();
    const nack = vi.fn();

    const event = await makeEvent();
    await rabbit.handler({ body: event, ack, nack });

    expect(api.insertPages).toHaveBeenCalledTimes(1);
    expect(ack).toHaveBeenCalled();
    expect(nack).not.toHaveBeenCalled();

    await stop();
    expect(rabbit.api.close).toHaveBeenCalled();
  });

  it('nacks (DLQ) on unsupported event type', async () => {
    await startConsumer({
      rabbit: rabbit.api as any,
      exchange: 'cms.events',
      queue: 'q',
      routingKey: 'cms.page.published.v1',
      prefetch: 5,
      api: api as any,
    });

    const ack = vi.fn();
    const nack = vi.fn();

    await rabbit.handler({
      body: { type: 'CmsPagePublished@v2' }, // unsupported
      ack,
      nack,
    });

    expect(api.insertPages).not.toHaveBeenCalled();
    expect(ack).not.toHaveBeenCalled();
    expect(nack).toHaveBeenCalledWith(false);
  });

  it('nacks (DLQ) on content hash mismatch', async () => {
    await startConsumer({
      rabbit: rabbit.api as any,
      exchange: 'cms.events',
      queue: 'q',
      routingKey: 'cms.page.published.v1',
      prefetch: 5,
      api: api as any,
    });

    const ack = vi.fn();
    const nack = vi.fn();

    const event = await makeEvent();
    // mess with the hash
    (event as any).contentHash = '0'.repeat(64);

    await rabbit.handler({ body: event, ack, nack });

    expect(api.insertPages).not.toHaveBeenCalled();
    expect(ack).not.toHaveBeenCalled();
    expect(nack).toHaveBeenCalledWith(false);
  });

  it('acks when mapper yields no rows', async () => {
    await startConsumer({
      rabbit: rabbit.api as any,
      exchange: 'cms.events',
      queue: 'q',
      routingKey: 'cms.page.published.v1',
      prefetch: 5,
      api: api as any,
    });

    const ack = vi.fn();
    const nack = vi.fn();

    const event = await makeEvent({
      routes: [{ language: 'zz_@@', path: '' }] as any,
    });

    await rabbit.handler({ body: event, ack, nack });

    expect(api.insertPages).not.toHaveBeenCalled();
    expect(ack).toHaveBeenCalled();
    expect(nack).not.toHaveBeenCalled();
  });

  it('nacks(requeue=true) on transient error (API failure)', async () => {
    api.insertPages.mockRejectedValueOnce(new Error('boom'));

    await startConsumer({
      rabbit: rabbit.api as any,
      exchange: 'cms.events',
      queue: 'q',
      routingKey: 'cms.page.published.v1',
      prefetch: 5,
      api: api as any,
    });

    const ack = vi.fn();
    const nack = vi.fn();

    const event = await makeEvent();
    await rabbit.handler({ body: event, ack, nack });

    expect(ack).not.toHaveBeenCalled();
    expect(nack).toHaveBeenCalledWith(true);
  });
});
