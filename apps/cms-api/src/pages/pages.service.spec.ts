import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { PagesService } from './pages.service';
import { Page } from '../common/entities/page.entity';
import { PageRoute } from '../common/entities/page-route.entity';
import { createMockRepository } from '../test-helpers/database.helpers';

// Mock external dependencies
vi.mock('node:crypto', () => ({
  randomUUID: vi.fn(() => 'mock-uuid'),
}));

vi.mock('@velo/helpers', () => ({
  sha256Hex: vi.fn(() => Promise.resolve('mock-hash')),
  stableStringify: vi.fn(() => 'mock-stringify'),
}));

describe(PagesService.name, () => {
  let service: PagesService;
  let mockPagesRepo: ReturnType<typeof createMockRepository>;
  let mockRoutesRepo: ReturnType<typeof createMockRepository>;
  let mockRabbitClient: { publishJson: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockPagesRepo = createMockRepository();
    mockRoutesRepo = createMockRepository();
    mockRabbitClient = {
      publishJson: vi.fn(),
    };

    service = new PagesService(
      mockPagesRepo as any,
      mockRoutesRepo as any,
      mockRabbitClient as any,
    );
  });

  describe('createPage', () => {
    it('should create and save a new page', async () => {
      const name = 'Test Page';
      const data = { content: [], root: {} };
      const mockPage = { id: 'page-id', name, data };

      mockPagesRepo.create.mockReturnValue(mockPage as Page);
      mockPagesRepo.save.mockResolvedValue(mockPage as Page);

      const result = await service.createPage(name, data);

      expect(result).toBe(mockPage);
      expect(mockPagesRepo.create).toHaveBeenCalledWith({ name, data });
      expect(mockPagesRepo.save).toHaveBeenCalledWith(mockPage);
    });
  });

  describe('findAllSummaries', () => {
    it('should return page summaries with id and name only', async () => {
      const mockPages = [
        { id: 'page-1', name: 'Page 1' },
        { id: 'page-2', name: 'Page 2' },
      ];

      mockPagesRepo.find.mockResolvedValue(mockPages as Page[]);

      const result = await service.findAllSummaries();

      expect(result).toEqual(mockPages);
      expect(mockPagesRepo.find).toHaveBeenCalledWith({
        select: ['id', 'name'],
      });
    });
  });

  describe('findOneById', () => {
    it('should return page when found', async () => {
      const mockPage = {
        name: 'Test Page',
        data: { content: [], root: {} },
      };

      mockPagesRepo.findOne.mockResolvedValue(mockPage as any);

      const result = await service.findOneById('page-id');

      expect(result).toEqual({
        name: 'Test Page',
        data: { content: [], root: {} },
      });
      expect(mockPagesRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'page-id' },
        select: ['name', 'data'],
      });
    });

    it('should return null when page not found', async () => {
      mockPagesRepo.findOne.mockResolvedValue(null);

      const result = await service.findOneById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should handle missing data field gracefully', async () => {
      const mockPage = { name: 'Test Page' };

      mockPagesRepo.findOne.mockResolvedValue(mockPage as Page);

      const result = await service.findOneById('page-id');

      expect(result).toEqual({
        name: 'Test Page',
        data: {},
      });
    });
  });

  describe('updatePage', () => {
    it('should update page name', async () => {
      const existingPage = {
        id: 'page-id',
        name: 'Old Name',
        data: { content: [], root: {} },
      };
      const updatedPage = { ...existingPage, name: 'New Name' };

      mockPagesRepo.findOne.mockResolvedValue(existingPage as Page);
      mockPagesRepo.save.mockResolvedValue(updatedPage as Page);

      const result = await service.updatePage('page-id', { name: 'New Name' });

      expect(result).toEqual({
        name: 'New Name',
        data: { content: [], root: {} },
      });
      expect(existingPage.name).toBe('New Name');
    });

    it('should update page data', async () => {
      const existingPage = {
        id: 'page-id',
        name: 'Test Page',
        data: { content: [], root: {} },
      };
      const newData = { content: [{ type: 'Heading', props: {} }], root: {} };
      const updatedPage = { ...existingPage };
      (updatedPage as any).data = newData;

      mockPagesRepo.findOne.mockResolvedValue(existingPage as Page);
      mockPagesRepo.save.mockResolvedValue(updatedPage as Page);

      const result = await service.updatePage('page-id', { data: newData });

      expect(result).toEqual({
        name: 'Test Page',
        data: newData,
      });
    });

    it('should return null when page not found', async () => {
      mockPagesRepo.findOne.mockResolvedValue(null);

      const result = await service.updatePage('non-existent-id', { name: 'New Name' });

      expect(result).toBeNull();
    });
  });

  describe('publishPage', () => {
    it('should publish page with routes', async () => {
      const mockPage = {
        id: 'page-id',
        name: 'Test Page',
        data: { content: [], root: {} },
      };
      const mockRoutes = [
        { language: 'en', path: '/test', pageId: 'page-id' },
        { language: 'fr', path: '/test-fr', pageId: 'page-id' },
      ];

      mockPagesRepo.findOne.mockResolvedValue(mockPage as any);
      mockRoutesRepo.find.mockResolvedValue(mockRoutes as PageRoute[]);
      mockRabbitClient.publishJson.mockResolvedValue(undefined);

      // Mock Date for consistent testing
      const mockDate = new Date('2023-01-01T00:00:00.000Z');
      vi.setSystemTime(mockDate);

      const result = await service.publishPage('page-id');

      expect(result).toEqual({
        type: 'CmsPagePublished@v1',
        eventId: 'mock-uuid',
        name: 'Test Page',
        data: { content: [], root: {} },
        routes: [
          { language: 'en', path: '/test' },
          { language: 'fr', path: '/test-fr' },
        ],
        contentHash: 'mock-hash',
        publishedAt: '2023-01-01T00:00:00.000Z',
        occurredAt: '2023-01-01T00:00:00.000Z',
      });

      expect(mockRabbitClient.publishJson).toHaveBeenCalledWith(
        'cms.events',
        'cms.page.published.v1',
        expect.objectContaining({
          type: 'CmsPagePublished@v1',
          eventId: 'mock-uuid',
          name: 'Test Page',
        }),
        {
          messageId: 'mock-uuid',
          headers: {
            'x-event-type': 'CmsPagePublished',
            'x-event-version': 1,
            'x-page-id': 'page-id',
            'x-content-hash': 'mock-hash',
          },
        }
      );

      vi.useRealTimers();
    });

    it('should throw NotFoundException when page not found', async () => {
      mockPagesRepo.findOne.mockResolvedValue(null);

      await expect(service.publishPage('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should publish page with empty routes', async () => {
      const mockPage = {
        id: 'page-id',
        name: 'Test Page',
        data: { content: [], root: {} },
      };

      mockPagesRepo.findOne.mockResolvedValue(mockPage as any);
      mockRoutesRepo.find.mockResolvedValue([]);
      mockRabbitClient.publishJson.mockResolvedValue(undefined);

      const result = await service.publishPage('page-id');

      expect(result.routes).toEqual([]);
      expect(mockRabbitClient.publishJson).toHaveBeenCalled();
    });

    it('should handle page with missing data field', async () => {
      const mockPage = {
        id: 'page-id',
        name: 'Test Page',
      };

      mockPagesRepo.findOne.mockResolvedValue(mockPage as any);
      mockRoutesRepo.find.mockResolvedValue([]);
      mockRabbitClient.publishJson.mockResolvedValue(undefined);

      const result = await service.publishPage('page-id');

      expect(result.data).toEqual({});
      expect(mockRabbitClient.publishJson).toHaveBeenCalled();
    });
  });
});