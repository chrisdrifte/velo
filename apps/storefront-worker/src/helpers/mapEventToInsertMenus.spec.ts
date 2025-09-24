import { describe, expect, it } from 'vitest';
import { mapEventToInsertMenus } from './mapEventToInsertMenus';
import type { CmsMenuPublishedV1 } from '@velo/cms-events';

describe('mapEventToInsertMenus', () => {
  it('should map valid event to InsertMenusDto', () => {
    const event: CmsMenuPublishedV1 = {
      type: 'CmsMenuPublished@v1',
      eventId: '123e4567-e89b-12d3-a456-426614174000',
      slug: 'main-nav',
      name: 'Main Navigation',
      language: 'en',
      items: [{ id: '1', label: 'Home', url: '/' }],
      contentHash: 'a'.repeat(64),
      publishedAt: '2023-08-12T16:45:00Z',
      occurredAt: '2023-08-12T16:45:00Z',
    };

    const result = mapEventToInsertMenus(event);

    expect(result.eventId).toBe(event.eventId);
    expect(result.occurredAt).toBe(event.occurredAt);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].slug).toBe('main-nav');
    expect(result.rows[0].name).toBe('Main Navigation');
  });

  it('should return empty rows for invalid event', () => {
    const event: CmsMenuPublishedV1 = {
      type: 'CmsMenuPublished@v1',
      eventId: '123e4567-e89b-12d3-a456-426614174000',
      slug: '', // Invalid empty slug
      name: 'Main Navigation',
      language: 'en',
      items: [],
      contentHash: 'invalid-hash', // Invalid hash length
      publishedAt: '2023-08-12T16:45:00Z',
      occurredAt: '2023-08-12T16:45:00Z',
    };

    const result = mapEventToInsertMenus(event);

    expect(result.rows).toHaveLength(0);
  });
});