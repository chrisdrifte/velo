import type { CmsMenuPublishedV1Data } from '@velo/cms-events';

export interface InsertMenuDto {
  eventId: string;
  occurredAt: string;
  id: string;
  slug: string;
  name: string;
  language: string;
  items: unknown[];
  contentHash: string;
  publishedAt: string;
}

export function mapEventToInsertMenus(
  event: CmsMenuPublishedV1Data,
): InsertMenuDto {
  return {
    eventId: event.eventId,
    occurredAt: event.occurredAt,
    id: event.eventId, // Use eventId as the menu ID in storefront
    slug: event.slug,
    name: event.name,
    language: event.language,
    items: event.items,
    contentHash: event.contentHash,
    publishedAt: event.publishedAt,
  };
}