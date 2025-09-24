import type { CmsMenuPublishedV1 } from '@velo/cms-events';
import { InsertMenusDto } from '../types/InsertMenusDto.js';
import { InsertMenuRowDto } from '../types/InsertMenuRowDto.js';

export function mapEventToInsertMenus(
  event: CmsMenuPublishedV1,
): InsertMenusDto {
  const row: InsertMenuRowDto = {
    slug: event.slug,
    name: event.name,
    language: event.language,
    items: event.items,
    contentHash: event.contentHash,
    publishedAt: event.publishedAt,
  };

  // Basic validation
  const isValid = 
    row.slug.length > 0 &&
    row.name.length > 0 &&
    row.language.length > 0 &&
    row.publishedAt.length > 0 &&
    row.contentHash.length === 64; // SHA-256 hex

  return {
    eventId: event.eventId,
    occurredAt: event.occurredAt,
    rows: isValid ? [row] : [],
  };
}