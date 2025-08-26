import type { CmsPagePublishedV1Schema } from '@velo/cms-events';
import { InsertPagesDto } from '../types/InsertPagesDto.js';
import { InsertRowDto } from '../types/InsertRowDto.js';

function normalizePath(path: string): string {
  if (!path) return '/';
  let p = path.trim();
  if (!p.startsWith('/')) p = `/${p}`;
  return p.replace(/\/{2,}/g, '/');
}

function isValidLanguage(tag: string): boolean {
  if (tag === '**') {
    return true;
  }

  return /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(tag);
}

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
  event: CmsPagePublishedV1Schema,
): InsertPagesDto {
  const rows: InsertRowDto[] = (event.routes ?? []).map((r) => ({
    language: (r as { language?: string }).language ?? '',
    path: normalizePath((r as { path?: string }).path ?? ''),
    name: event.name,
    data: (event.data ?? {}) as Record<string, unknown>,
    contentHash: event.contentHash,
    publishedAt: event.publishedAt,
  }));

  console.log(event, rows);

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
