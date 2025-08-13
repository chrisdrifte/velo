import { type Binding } from '@velo/rabbitmq';
import type { CmsPagePublishedV1 } from '@velo/cms-events';
import { isRecord } from '@velo/helpers';
import { mapEventToInsertPages } from '../domain/mapEventToInsertPages.js';
import { verifyContentHash } from '../domain/verifyContentHash.js';
import type { ConsumerDeps } from './ConsumerDeps.js';

export async function startConsumer(
  deps: ConsumerDeps
): Promise<() => Promise<void>> {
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
  });

  const tag = await deps.rabbit.consume(
    deps.queue,
    async ({ body, ack, nack }) => {
      try {
        if (!isRecord(body)) {
          console.warn('[consumer] non-object message body; DLQ');
          return nack(false);
        }

        const event = body as CmsPagePublishedV1;

        if (event.type !== 'CmsPagePublished@v1') {
          console.warn(
            `[consumer] unsupported event type=${String(
              (event as { type?: unknown }).type
            )}; DLQ`
          );
          return nack(false);
        }

        const ok = await verifyContentHash(
          {
            name: event.name,
            data: (event.data ?? {}) as Record<string, unknown>,
            routes: (event.routes ?? []) as unknown[],
          },
          event.contentHash
        );

        if (!ok) {
          console.warn(
            `[consumer] content hash mismatch eventId=${event.eventId}; DLQ`
          );
          return nack(false);
        }

        const dto = mapEventToInsertPages(event);
        if (dto.rows.length === 0) {
          console.warn(
            `[consumer] no valid rows eventId=${event.eventId}; ack`
          );
          return ack();
        }

        const { inserted, skipped } = await deps.api.insertPages(dto);
        console.log(
          `[consumer] ok eventId=${event.eventId} rows=${dto.rows.length} inserted=${inserted} skipped=${skipped}`
        );
        return ack();
      } catch (err) {
        console.error('[consumer] transient failure, requeue', err);
        return nack(true);
      }
    },
    { prefetch: deps.prefetch }
  );

  console.log(`[consumer] consuming tag=${tag}`);
  return async () => {
    await deps.rabbit.close();
  };
}
