import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PagesService } from './pages.service';
import { createMockRepository } from '@velo/test-helpers';

describe(PagesService.name, () => {
  let service: PagesService;
  let repo: ReturnType<typeof createMockRepository>;
  let qb: any;

  beforeEach(() => {
    vi.resetAllMocks();
    repo = createMockRepository();

    // Minimal query builder surface used by the service
    qb = {
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      getOne: vi.fn(),
      getRawMany: vi.fn(),
    };
    repo.createQueryBuilder.mockImplementation(() => qb);

    service = new PagesService(repo as any);
  });

  // --- insertFromEvent ---

  it('insertFromEvent: inserts when no existing page matches (core path)', async () => {
    const dto = {
      eventId: 'eventId',
      rows: [
        {
          language: 'en',
          path: '/home',
          name: 'Home',
          data: { content: [], root: {} },
          contentHash: 'h1',
          publishedAt: '2023-01-01T00:00:00.000Z',
        },
        {
          language: 'fr',
          path: '/accueil',
          name: 'Accueil',
          data: { content: [], root: {} },
          contentHash: 'h2',
          publishedAt: '2023-01-01T00:00:00.000Z',
        },
      ],
      occurredAt: new Date().toString(),
    };

    qb.getOne.mockResolvedValue(null); // no matches for both rows

    const created1 = {
      id: 'p-en',
      ...dto.rows[0],
      publishedAt: new Date(dto.rows[0].publishedAt),
    };
    const created2 = {
      id: 'p-fr',
      ...dto.rows[1],
      publishedAt: new Date(dto.rows[1].publishedAt),
    };

    repo.create
      .mockReturnValueOnce(created1 as any)
      .mockReturnValueOnce(created2 as any);
    repo.save
      .mockResolvedValueOnce(created1 as any)
      .mockResolvedValueOnce(created2 as any);

    const result = await service.insertFromEvent(dto);

    expect(result).toEqual({ inserted: 2, skipped: 0 });
    expect(repo.create).toHaveBeenCalledTimes(2);
    expect(repo.save).toHaveBeenCalledTimes(2);
    // sanity: the language/path filter was used
    expect(qb.where).toHaveBeenCalledWith(
      'p.language = :language AND p.path = :path',
      expect.objectContaining({ language: 'en', path: '/home' }),
    );
  });

  it('insertFromEvent: skips when content hash matches existing', async () => {
    const dto = {
      eventId: 'eventId',
      rows: [
        {
          language: 'en',
          path: '/home',
          name: 'Home',
          data: { content: [], root: {} },
          contentHash: 'h1',
          publishedAt: '2023-01-01T00:00:00.000Z',
        },
      ],
      occurredAt: new Date().toString(),
    };

    qb.getOne.mockResolvedValue({
      id: 'existing',
      language: 'en',
      path: '/home',
      contentHash: 'h1', // same hash -> skip
      publishedAt: new Date('2023-01-01T00:00:00.000Z'),
    });

    const result = await service.insertFromEvent(dto);

    expect(result).toEqual({ inserted: 0, skipped: 1 });
    expect(repo.create).not.toHaveBeenCalled();
    expect(repo.save).not.toHaveBeenCalled();
  });

  // --- resolveLatest ---

  it('resolveLatest: exact language match, defaults missing data to {}, ISO publishedAt', async () => {
    qb.getOne.mockResolvedValue({
      language: 'en',
      path: '/home',
      name: 'Home',
      // data missing on purpose
      contentHash: 'h1',
      publishedAt: new Date('2023-01-01T00:00:00.000Z'),
    });

    const result = await service.resolveLatest('en', '/home');

    expect(result).toEqual({
      language: 'en',
      path: '/home',
      name: 'Home',
      data: {},
      contentHash: 'h1',
      publishedAt: '2023-01-01T00:00:00.000Z',
    });
    expect(qb.where).toHaveBeenCalledWith('p.path = :path', { path: '/home' });
    expect(qb.andWhere).toHaveBeenCalledWith('p.language IN (:...langs)', {
      langs: ['en', '**'],
    });
  });

  it('resolveLatest: falls back to "**" when exact language not found', async () => {
    qb.getOne.mockResolvedValue({
      language: '**',
      path: '/home',
      name: 'Home (Default)',
      data: { content: [], root: {} },
      contentHash: 'h1',
      publishedAt: new Date('2023-01-01T00:00:00.000Z'),
    });

    const result = await service.resolveLatest('de', '/home');

    expect(result.language).toBe('**');
    expect(result.path).toBe('/home');
    expect(result.publishedAt).toBe('2023-01-01T00:00:00.000Z');
    expect(qb.andWhere).toHaveBeenCalledWith('p.language IN (:...langs)', {
      langs: ['de', '**'],
    });
  });

  it('resolveLatest: returns 404 payload when nothing found', async () => {
    qb.getOne.mockResolvedValue(null);

    const result = await service.resolveLatest('en', '/nope');

    expect(result).toEqual({
      language: 'en',
      path: '/nope',
      name: '404',
      data: {
        content: [
          { type: 'Heading', props: { children: 'Not found', id: 'h1' } },
        ],
        root: {},
      },
      contentHash: 'not-found',
      publishedAt: '1970-01-01T00:00:00.000Z',
    });
  });

  // --- list ---

  it('list: deduplicates by path, keeping the latest per path', async () => {
    qb.getRawMany.mockResolvedValue([
      {
        path: '/page1',
        name: 'Page 1 v3',
        publishedat: new Date('2023-01-03T00:00:00.000Z'),
      },
      {
        path: '/page2',
        name: 'Page 2 v2',
        publishedat: new Date('2023-01-02T00:00:00.000Z'),
      },
      {
        path: '/page1',
        name: 'Page 1 v2',
        publishedat: new Date('2023-01-02T00:00:00.000Z'),
      },
      {
        path: '/page1',
        name: 'Page 1 v1',
        publishedat: new Date('2023-01-01T00:00:00.000Z'),
      },
      {
        path: '/page2',
        name: 'Page 2 v1',
        publishedat: new Date('2023-01-01T00:00:00.000Z'),
      },
    ]);

    const result = await service.list('en');

    expect(result).toEqual([
      { path: '/page1', name: 'Page 1 v3' },
      { path: '/page2', name: 'Page 2 v2' },
    ]);
  });

  it('list: empty result → []', async () => {
    qb.getRawMany.mockResolvedValue([]);

    const result = await service.list('en');

    expect(result).toEqual([]);
  });
});
