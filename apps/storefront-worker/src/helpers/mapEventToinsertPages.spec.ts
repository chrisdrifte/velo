import { describe, expect, it } from 'vitest';

import type { CmsPagePublishedV1Data } from '@velo/cms-events';
import { mapEventToInsertPages } from './mapEventToInsertPages.js';

async function makeHash(input: {
  name: string;
  data: Record<string, unknown>;
  routes: unknown[];
}) {
  const { sha256Hex, stableStringify } = await import('@velo/helpers');
  return sha256Hex(stableStringify(input));
}

describe('mapEventToInsertPages', () => {
  it('maps a valid event to InsertPagesDto with normalized paths and deduped rows', async () => {
    const name = 'About Us';
    const data = {
      content: [{ type: 'Heading', props: { children: 'Hello', id: 'h1' } }],
      root: {},
    };
    const routes = [
      { language: 'en', path: 'About' }, // no leading slash -> normalize
      { language: 'en', path: '/About' }, // duplicate -> dedupe
      { language: 'de-DE', path: '/Über//Uns' }, // collapse double slash
      { language: 'xx_??', path: '/invalid' }, // invalid language -> filtered out
    ];
    const publishedAt = '2025-08-12T16:45:00Z';
    const occurredAt = '2025-08-12T16:45:01Z';
    const eventId = '11111111-1111-4111-8111-111111111111';

    const contentHash = await makeHash({ name, data, routes });

    const event: CmsPagePublishedV1Data = {
      type: 'CmsPagePublished@v1',
      eventId,
      name,
      data,
      routes,
      contentHash,
      publishedAt,
      occurredAt,
    };

    const dto = mapEventToInsertPages(event);

    expect(dto.eventId).toBe(eventId);
    expect(dto.occurredAt).toBe(occurredAt);

    // rows: en:/About (deduped), de-DE:/Über/Uns (normalized)
    expect(dto.rows).toHaveLength(2);

    const en = dto.rows.find((r) => r.language === 'en');
    const de = dto.rows.find((r) => r.language === 'de-DE');

    expect(en).toBeTruthy();
    expect(en?.path).toBe('/About');
    expect(en?.name).toBe(name);
    expect(en?.data).toEqual(data);
    expect(en?.contentHash).toBe(contentHash);
    expect(en?.publishedAt).toBe(publishedAt);

    expect(de).toBeTruthy();
    expect(de?.path).toBe('/Über/Uns');
  });

  it('produces empty rows when all routes are invalid', () => {
    const event: CmsPagePublishedV1Data = {
      type: 'CmsPagePublished@v1',
      eventId: 'e',
      name: '',
      data: {},
      routes: [{ language: 'zz_@@', path: '' }],
      contentHash: 'x',
      publishedAt: '',
      occurredAt: 't',
    };
    const dto = mapEventToInsertPages(event);
    expect(dto.rows).toHaveLength(0);
  });
});
