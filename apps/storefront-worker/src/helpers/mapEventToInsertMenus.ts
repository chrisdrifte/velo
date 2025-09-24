import type { CmsMenuPublishedV1Data } from '@velo/cms-events';
import { InsertMenusDto } from '../types/InsertMenusDto.js';

export function mapEventToInsertMenus(
  event: CmsMenuPublishedV1Data,
): InsertMenusDto {
  return {
    eventId: event.eventId,
    occurredAt: event.occurredAt,
    slug: event.slug,
    language: event.language,
    name: event.name,
    items: event.items,
    contentHash: event.contentHash,
    publishedAt: event.publishedAt,
  };
}