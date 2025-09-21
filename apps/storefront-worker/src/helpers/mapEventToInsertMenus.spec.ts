import { mapEventToInsertMenus } from './mapEventToInsertMenus';
import { CmsMenuPublishedV1Data } from '@velo/cms-events';

describe('mapEventToInsertMenus', () => {
  it('should map menu event to insert DTO', () => {
    const event: CmsMenuPublishedV1Data = {
      type: 'CmsMenuPublished@v1',
      eventId: 'event-123',
      slug: 'header-menu',
      name: 'Header Menu',
      items: [
        { id: 'home', label: 'Home', url: '/' },
        { id: 'about', label: 'About', url: '/about' },
      ],
      contentHash: 'hash123',
      publishedAt: '2023-01-01T00:00:00.000Z',
      occurredAt: '2023-01-01T00:00:00.000Z',
    };

    const result = mapEventToInsertMenus(event);

    expect(result).toEqual({
      eventId: 'event-123',
      occurredAt: '2023-01-01T00:00:00.000Z',
      id: 'event-123',
      slug: 'header-menu',
      name: 'Header Menu',
      items: event.items,
      contentHash: 'hash123',
      publishedAt: '2023-01-01T00:00:00.000Z',
    });
  });
});