import { type Binding } from '@velo/rabbitmq';
import { cmsPagePublishedV1Schema, schema as cmsMenuPublishedV1Schema } from '@velo/cms-events';
import { mapEventToInsertPages } from './mapEventToInsertPages.js';
import { mapEventToInsertMenus } from './mapEventToInsertMenus.js';
import { verifyContentHash } from './verifyContentHash.js';
import { verifyMenuContentHash } from './verifyMenuContentHash.js';
import type { ConsumerDeps } from '../types/ConsumerDeps.js';

export async function startConsumer(
  deps: ConsumerDeps,
): Promise<() => Promise<void>> {
  const RETRY_DELAY_MS = 600_000;
  const retryQueue = `${deps.queue}.retry`;

  await deps.rabbit.assertExchange({
    exchange: deps.exchange,
    type: 'topic',
    durable: true,
  });

  const bindings: Binding[] = [
    { queue: deps.queue, routingKey: deps.routingKey },
  ];
  await deps.rabbit.assertQueueAndBind(deps.queue, deps.exchange, bindings, {
    durable: true,
    deadLetterExchange: '',
    deadLetterRoutingKey: retryQueue,
  });

  await deps.rabbit.assertQueueAndBind(retryQueue, deps.exchange, [], {
    durable: true,
    messageTtl: RETRY_DELAY_MS,
    deadLetterExchange: '',
    deadLetterRoutingKey: deps.queue,
  });

  const tag = await deps.rabbit.consume(
    deps.queue,
    async ({ body, raw, ack, nack }) => {
      try {
        const { isRecord } = await import('@velo/helpers');
        if (!isRecord(body)) {
          console.warn('[consumer] non-object body; ack (poison)');
          return ack();
        }

        if (body.type !== 'CmsPagePublished@v1' && body.type !== 'CmsMenuPublished@v1') {
          console.info(`[consumer] ignore type=${body.type}; ack`);
          return ack();
        }

        if (body.type === 'CmsPagePublished@v1') {
          const event = cmsPagePublishedV1Schema.parse(body);

          const ok = await verifyContentHash(
            {
              name: event.name,
              data: (event.data ?? {}) as Record<string, unknown>,
              routes: (event.routes ?? []) as unknown[],
            },
            event.contentHash,
          );
          if (!ok) {
            console.warn(
              `[consumer] content hash mismatch eventId=${event.eventId}; ack (poison)`,
            );
            return ack();
          }

          const dto = mapEventToInsertPages(event);
          if (dto.rows.length === 0) {
            console.warn(
              `[consumer] no valid rows eventId=${event.eventId}; ack`,
            );
            return ack();
          }

          const { inserted, skipped } = await deps.api.insertPages(dto);
          console.info(
            `[consumer] ok eventId=${event.eventId} inserted=${inserted} skipped=${skipped} rk=${raw.fields.routingKey}`,
          );
          return ack();
        }

        if (body.type === 'CmsMenuPublished@v1') {
          const event = cmsMenuPublishedV1Schema.parse(body);

          const ok = await verifyMenuContentHash(
            {
              slug: event.slug,
              name: event.name,
              items: event.items,
            },
            event.contentHash,
          );
          if (!ok) {
            console.warn(
              `[consumer] content hash mismatch eventId=${event.eventId}; ack (poison)`,
            );
            return ack();
          }

          const dto = mapEventToInsertMenus(event);
          if (dto.rows.length === 0) {
            console.warn(
              `[consumer] no valid rows eventId=${event.eventId}; ack`,
            );
            return ack();
          }

          const { inserted, skipped } = await deps.api.insertMenus(dto);
          console.info(
            `[consumer] ok eventId=${event.eventId} inserted=${inserted} skipped=${skipped} rk=${raw.fields.routingKey}`,
          );
          return ack();
        }
      } catch (err) {
        console.error('[consumer] transient failure; send to retry', err);
        return nack(false);
      }
    },
    { prefetch: deps.prefetch },
  );

  console.info(`[consumer] consuming tag=${tag}`);
  return async () => {
    await deps.rabbit.close();
  };
}
