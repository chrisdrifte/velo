import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { PagesController } from './pages.controller';

describe(PagesController.name, () => {
  let controller: PagesController;
  let mockService: {
    createPage: ReturnType<typeof vi.fn>;
    findAllSummaries: ReturnType<typeof vi.fn>;
    findOneById: ReturnType<typeof vi.fn>;
    updatePage: ReturnType<typeof vi.fn>;
    publishPage: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockService = {
      createPage: vi.fn(),
      findAllSummaries: vi.fn(),
      findOneById: vi.fn(),
      updatePage: vi.fn(),
      publishPage: vi.fn(),
    };

    controller = new PagesController(mockService as any);
  });

  describe('createPage', () => {
    it('should create a new page', async () => {
      const createDto = {
        name: 'Test Page',
        data: { content: [], root: {} },
      };
      const mockPage = { id: 'page-id', ...createDto };

      mockService.createPage.mockResolvedValue(mockPage);

      const result = await controller.createPage(createDto);

      expect(result).toBe(mockPage);
      expect(mockService.createPage).toHaveBeenCalledWith('Test Page', createDto.data);
    });
  });

  describe('getPages', () => {
    it('should return page summaries', async () => {
      const mockSummaries = [
        { id: 'page-1', name: 'Page 1' },
        { id: 'page-2', name: 'Page 2' },
      ];

      mockService.findAllSummaries.mockResolvedValue(mockSummaries);

      const result = await controller.getPages();

      expect(result).toBe(mockSummaries);
      expect(mockService.findAllSummaries).toHaveBeenCalledTimes(1);
    });
  });

  describe('getPageById', () => {
    it('should return page when found', async () => {
      const mockPage = {
        name: 'Test Page',
        data: { content: [], root: {} },
      };

      mockService.findOneById.mockResolvedValue(mockPage);

      const result = await controller.getPageById('page-id');

      expect(result).toBe(mockPage);
      expect(mockService.findOneById).toHaveBeenCalledWith('page-id');
    });

    it('should throw NotFoundException when page not found', async () => {
      mockService.findOneById.mockResolvedValue(null);

      await expect(controller.getPageById('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('updatePage', () => {
    it('should update page when found', async () => {
      const updateDto = { name: 'Updated Page' };
      const mockUpdatedPage = {
        name: 'Updated Page',
        data: { content: [], root: {} },
      };

      mockService.updatePage.mockResolvedValue(mockUpdatedPage);

      const result = await controller.updatePage('page-id', updateDto);

      expect(result).toBe(mockUpdatedPage);
      expect(mockService.updatePage).toHaveBeenCalledWith('page-id', updateDto);
    });

    it('should throw NotFoundException when page not found', async () => {
      const updateDto = { name: 'Updated Page' };
      mockService.updatePage.mockResolvedValue(null);

      await expect(controller.updatePage('non-existent-id', updateDto)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw BadRequestException when neither name nor data provided', async () => {
      await expect(controller.updatePage('page-id', {})).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('publishPage', () => {
    it('should publish page and return event', async () => {
      const mockEvent = {
        type: 'CmsPagePublished@v1',
        eventId: 'event-id',
        name: 'Test Page',
        data: { content: [], root: {} },
        routes: [],
        contentHash: 'hash',
        publishedAt: '2023-01-01T00:00:00.000Z',
        occurredAt: '2023-01-01T00:00:00.000Z',
      };

      mockService.publishPage.mockResolvedValue(mockEvent);

      const result = await controller.publishPage('page-id');

      expect(result).toEqual({
        message: 'Published',
        event: mockEvent,
      });
      expect(mockService.publishPage).toHaveBeenCalledWith('page-id');
    });

    it('should propagate NotFoundException from service', async () => {
      mockService.publishPage.mockRejectedValue(new NotFoundException());

      await expect(controller.publishPage('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});