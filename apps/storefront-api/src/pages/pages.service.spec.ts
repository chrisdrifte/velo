import { describe, expect, it, vi, beforeEach } from 'vitest';

import { PagesService } from './pages.service';
import { Page } from '../common/entities/page.entity';
import { createMockRepository } from '@velo/test-helpers';

describe(PagesService.name, () => {
  let service: PagesService;
  let mockRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockRepo = createMockRepository();

    // Add query builder methods
    mockRepo.createQueryBuilder = vi.fn().mockReturnValue({
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getOne: vi.fn(),
      select: vi.fn().mockReturnThis(),
      getRawMany: vi.fn(),
    });

    service = new PagesService(mockRepo as any);
  });

  describe('insertFromEvent', () => {
    it('should insert new pages when no existing page matches content hash', async () => {
      const dto = {
        rows: [
          {
            language: 'en',
            path: '/home',
            name: 'Home Page',
            data: { content: [], root: {} },
            contentHash: 'hash-123',
            publishedAt: '2023-01-01T00:00:00.000Z',
          },
          {
            language: 'fr',
            path: '/accueil',
            name: 'Page d\'accueil',
            data: { content: [], root: {} },
            contentHash: 'hash-456',
            publishedAt: '2023-01-01T00:00:00.000Z',
          },
        ],
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(null); // No existing pages

      const mockCreatedPages = dto.rows.map(row => ({
        id: `page-${row.language}`,
        ...row,
        publishedAt: new Date(row.publishedAt),
      }));

      mockRepo.create
        .mockReturnValueOnce(mockCreatedPages[0] as Page)
        .mockReturnValueOnce(mockCreatedPages[1] as Page);
      mockRepo.save
        .mockResolvedValueOnce(mockCreatedPages[0] as Page)
        .mockResolvedValueOnce(mockCreatedPages[1] as Page);

      const result = await service.insertFromEvent(dto);

      expect(result).toEqual({ inserted: 2, skipped: 0 });
      expect(mockRepo.create).toHaveBeenCalledTimes(2);
      expect(mockRepo.save).toHaveBeenCalledTimes(2);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'p.language = :language AND p.path = :path',
        expect.objectContaining({ language: 'en', path: '/home' })
      );
    });

    it('should skip pages when content hash matches existing page', async () => {
      const dto = {
        rows: [
          {
            language: 'en',
            path: '/home',
            name: 'Home Page',
            data: { content: [], root: {} },
            contentHash: 'hash-123',
            publishedAt: '2023-01-01T00:00:00.000Z',
          },
        ],
      };

      const existingPage = {
        id: 'existing-page',
        language: 'en',
        path: '/home',
        name: 'Home Page',
        contentHash: 'hash-123', // Same hash
        publishedAt: new Date('2023-01-01T00:00:00.000Z'),
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(existingPage as Page);

      const result = await service.insertFromEvent(dto);

      expect(result).toEqual({ inserted: 0, skipped: 1 });
      expect(mockRepo.create).not.toHaveBeenCalled();
      expect(mockRepo.save).not.toHaveBeenCalled();
    });

    it('should insert page when content hash differs from existing page', async () => {
      const dto = {
        rows: [
          {
            language: 'en',
            path: '/home',
            name: 'Home Page Updated',
            data: { content: [{ type: 'Heading', props: {} }], root: {} },
            contentHash: 'hash-456',
            publishedAt: '2023-01-02T00:00:00.000Z',
          },
        ],
      };

      const existingPage = {
        id: 'existing-page',
        language: 'en',
        path: '/home',
        name: 'Home Page',
        contentHash: 'hash-123', // Different hash
        publishedAt: new Date('2023-01-01T00:00:00.000Z'),
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(existingPage as Page);

      const mockCreatedPage = {
        id: 'new-page',
        ...dto.rows[0],
        publishedAt: new Date(dto.rows[0].publishedAt),
      };

      mockRepo.create.mockReturnValue(mockCreatedPage as Page);
      mockRepo.save.mockResolvedValue(mockCreatedPage as Page);

      const result = await service.insertFromEvent(dto);

      expect(result).toEqual({ inserted: 1, skipped: 0 });
      expect(mockRepo.create).toHaveBeenCalledWith({
        language: 'en',
        path: '/home',
        name: 'Home Page Updated',
        data: { content: [{ type: 'Heading', props: {} }], root: {} },
        contentHash: 'hash-456',
        publishedAt: new Date('2023-01-02T00:00:00.000Z'),
      });
    });

    it('should handle mixed insert and skip operations', async () => {
      const dto = {
        rows: [
          {
            language: 'en',
            path: '/home',
            name: 'Home Page',
            data: { content: [], root: {} },
            contentHash: 'hash-123',
            publishedAt: '2023-01-01T00:00:00.000Z',
          },
          {
            language: 'en',
            path: '/about',
            name: 'About Page',
            data: { content: [], root: {} },
            contentHash: 'hash-456',
            publishedAt: '2023-01-01T00:00:00.000Z',
          },
        ],
      };

      const existingPage = {
        id: 'existing-page',
        language: 'en',
        path: '/home',
        contentHash: 'hash-123', // Same hash - will skip
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne
        .mockResolvedValueOnce(existingPage as Page) // First call - existing page
        .mockResolvedValueOnce(null); // Second call - no existing page

      const mockCreatedPage = {
        id: 'new-page',
        ...dto.rows[1],
        publishedAt: new Date(dto.rows[1].publishedAt),
      };

      mockRepo.create.mockReturnValue(mockCreatedPage as Page);
      mockRepo.save.mockResolvedValue(mockCreatedPage as Page);

      const result = await service.insertFromEvent(dto);

      expect(result).toEqual({ inserted: 1, skipped: 1 });
      expect(mockRepo.create).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });
  });

  describe('resolveLatest', () => {
    it('should return latest page for exact language match', async () => {
      const mockPage = {
        language: 'en',
        path: '/home',
        name: 'Home Page',
        data: { content: [], root: {} },
        contentHash: 'hash-123',
        publishedAt: new Date('2023-01-01T00:00:00.000Z'),
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(mockPage as Page);

      const result = await service.resolveLatest('en', '/home');

      expect(result).toEqual({
        language: 'en',
        path: '/home',
        name: 'Home Page',
        data: { content: [], root: {} },
        contentHash: 'hash-123',
        publishedAt: '2023-01-01T00:00:00.000Z',
      });
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('p.path = :path', { path: '/home' });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('p.language IN (:...langs)', { langs: ['en', '**'] });
    });

    it('should return fallback language page when exact language not found', async () => {
      const mockPage = {
        language: '**',
        path: '/home',
        name: 'Home Page (Default)',
        data: { content: [], root: {} },
        contentHash: 'hash-123',
        publishedAt: new Date('2023-01-01T00:00:00.000Z'),
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(mockPage as Page);

      const result = await service.resolveLatest('de', '/home');

      expect(result).toEqual({
        language: '**',
        path: '/home',
        name: 'Home Page (Default)',
        data: { content: [], root: {} },
        contentHash: 'hash-123',
        publishedAt: '2023-01-01T00:00:00.000Z',
      });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('p.language IN (:...langs)', { langs: ['de', '**'] });
    });

    it('should return 404 page when no page found', async () => {
      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(null);

      const result = await service.resolveLatest('en', '/nonexistent');

      expect(result).toEqual({
        language: 'en',
        path: '/nonexistent',
        name: '404',
        data: {
          content: [
            {
              type: 'Heading',
              props: { children: 'Not found', id: 'h1' },
            },
          ],
          root: {},
        },
        contentHash: 'not-found',
        publishedAt: '1970-01-01T00:00:00.000Z',
      });
    });

    it('should handle missing data field gracefully', async () => {
      const mockPage = {
        language: 'en',
        path: '/home',
        name: 'Home Page',
        // data field missing
        contentHash: 'hash-123',
        publishedAt: new Date('2023-01-01T00:00:00.000Z'),
      };

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(mockPage as Page);

      const result = await service.resolveLatest('en', '/home');

      expect(result.data).toEqual({});
    });

    it('should order by publishedAt DESC to get latest version', async () => {
      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(null);

      await service.resolveLatest('en', '/home');

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('p.publishedAt', 'DESC');
    });
  });

  describe('list', () => {
    it('should return latest pages for language', async () => {
      const mockRawPages = [
        { path: '/home', name: 'Home Page', publishedat: new Date('2023-01-02T00:00:00.000Z') },
        { path: '/about', name: 'About Page', publishedat: new Date('2023-01-01T00:00:00.000Z') },
        { path: '/home', name: 'Home Page Old', publishedat: new Date('2023-01-01T00:00:00.000Z') }, // Older version
      ];

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getRawMany.mockResolvedValue(mockRawPages);

      const result = await service.list('en');

      expect(result).toEqual([
        { path: '/home', name: 'Home Page' },
        { path: '/about', name: 'About Page' },
      ]);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('p.language = :language', { language: 'en' });
      expect(mockQueryBuilder.select).toHaveBeenCalledWith([
        'p.path AS path',
        'p.name AS name',
        'p.publishedAt AS publishedAt',
      ]);
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('p.publishedAt', 'DESC');
    });

    it('should handle empty results', async () => {
      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getRawMany.mockResolvedValue([]);

      const result = await service.list('en');

      expect(result).toEqual([]);
    });

    it('should deduplicate pages by path keeping latest', async () => {
      const mockRawPages = [
        { path: '/page1', name: 'Page 1 v3', publishedat: new Date('2023-01-03T00:00:00.000Z') },
        { path: '/page2', name: 'Page 2 v2', publishedat: new Date('2023-01-02T00:00:00.000Z') },
        { path: '/page1', name: 'Page 1 v2', publishedat: new Date('2023-01-02T00:00:00.000Z') },
        { path: '/page1', name: 'Page 1 v1', publishedat: new Date('2023-01-01T00:00:00.000Z') },
        { path: '/page2', name: 'Page 2 v1', publishedat: new Date('2023-01-01T00:00:00.000Z') },
      ];

      const mockQueryBuilder = mockRepo.createQueryBuilder();
      mockQueryBuilder.getRawMany.mockResolvedValue(mockRawPages);

      const result = await service.list('en');

      expect(result).toEqual([
        { path: '/page1', name: 'Page 1 v3' }, // Latest version of page1
        { path: '/page2', name: 'Page 2 v2' }, // Latest version of page2
      ]);
    });
  });
});