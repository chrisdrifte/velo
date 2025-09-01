import { isValidLanguage, normalizePath } from '@velo/helpers';

import type { CmsPagePublishedV1Data } from '@velo/cms-events';
import { InsertPagesDto } from '../types/InsertPagesDto.js';
import { InsertRowDto } from '../types/InsertRowDto.js';

function dedupeRows(rows: InsertRowDto[]): InsertRowDto[] {
  const seen = new Set<string>();
  const out: InsertRowDto[] = [];
  for (const r of rows) {
    const key = `${r.language}::${r.path}::${r.contentHash}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(r);
    }
  }
  return out;
}

export function mapEventToInsertPages(
  event: CmsPagePublishedV1Data,
): InsertPagesDto {
  const rows: InsertRowDto[] = (event.routes ?? []).map((r) => ({
    language: (r as { language?: string }).language ?? '',
    path: normalizePath((r as { path?: string }).path ?? ''),
    name: event.name,
    data: (event.data ?? {}) as Record<string, unknown>,
    contentHash: event.contentHash,
    publishedAt: event.publishedAt,
  }));

  const filtered = rows.filter(
    (r) =>
      r.name.length > 0 &&
      r.publishedAt.length > 0 &&
      isValidLanguage(r.language) &&
      r.path.length > 0,
  );

  return {
    eventId: event.eventId,
    occurredAt: event.occurredAt,
    rows: dedupeRows(filtered),
  };
}
