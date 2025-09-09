import { describe, expect, it, vi, beforeEach } from 'vitest';

import { PageRoutesController } from './page-routes.controller';

describe(PageRoutesController.name, () => {
  let controller: PageRoutesController;
  let mockService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOneById: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    deleteWithRedirect: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOneById: vi.fn(),
      update: vi.fn(),
      deleteWithRedirect: vi.fn(),
    };

    controller = new PageRoutesController(mockService as any);
  });

  describe('create', () => {
    it('should create a new page route', async () => {
      const createDto = {
        language: 'en',
        path: '/test',
        pageId: 'page-id',
      };
      const mockRoute = { id: 'route-id', ...createDto };

      mockService.create.mockResolvedValue(mockRoute);

      const result = await controller.create(createDto);

      expect(result).toBe(mockRoute);
      expect(mockService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('getAll', () => {
    it('should return all page routes', async () => {
      const mockRoutes = [
        { id: 'route-1', language: 'en', path: '/page1', pageId: 'page1' },
        { id: 'route-2', language: 'fr', path: '/page2', pageId: 'page2' },
      ];

      mockService.findAll.mockResolvedValue(mockRoutes);

      const result = await controller.getAll();

      expect(result).toBe(mockRoutes);
      expect(mockService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('getById', () => {
    it('should return page route when found', async () => {
      const mockRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test',
        pageId: 'page-id',
      };

      mockService.findOneById.mockResolvedValue(mockRoute);

      const result = await controller.getById('route-id');

      expect(result).toBe(mockRoute);
      expect(mockService.findOneById).toHaveBeenCalledWith('route-id');
    });
  });

  describe('update', () => {
    it('should update page route', async () => {
      const updateDto = { pageId: 'new-page-id' };
      const mockUpdatedRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test',
        pageId: 'new-page-id',
      };

      mockService.update.mockResolvedValue(mockUpdatedRoute);

      const result = await controller.update('route-id', updateDto);

      expect(result).toBe(mockUpdatedRoute);
      expect(mockService.update).toHaveBeenCalledWith('route-id', updateDto);
    });
  });

  describe('deleteWithRedirect', () => {
    it('should delete route and create redirect', async () => {
      const queryDto = { url: 'https://example.com' };
      const mockRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/test',
        url: 'https://example.com',
        httpCode: 301,
      };

      mockService.deleteWithRedirect.mockResolvedValue(mockRedirect);

      const result = await controller.deleteWithRedirect('route-id', queryDto);

      expect(result).toBe(mockRedirect);
      expect(mockService.deleteWithRedirect).toHaveBeenCalledWith(
        'route-id',
        'https://example.com'
      );
    });
  });
});