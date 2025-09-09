import { describe, expect, it, vi, beforeEach } from 'vitest';

import { RedirectsController } from './redirects.controller';

describe(RedirectsController.name, () => {
  let controller: RedirectsController;
  let mockService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOneById: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    deleteWithRoute: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOneById: vi.fn(),
      update: vi.fn(),
      deleteWithRoute: vi.fn(),
    };

    controller = new RedirectsController(mockService as any);
  });

  describe('create', () => {
    it('should create a new redirect', async () => {
      const createDto = {
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/new-path',
        httpCode: 301 as const,
      };
      const mockRedirect = { id: 'redirect-id', ...createDto };

      mockService.create.mockResolvedValue(mockRedirect);

      const result = await controller.create(createDto);

      expect(result).toBe(mockRedirect);
      expect(mockService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('getAll', () => {
    it('should return all redirects', async () => {
      const mockRedirects = [
        { id: 'redirect-1', language: 'en', path: '/old1', url: 'https://example.com/new1', httpCode: 301 },
        { id: 'redirect-2', language: 'fr', path: '/old2', url: 'https://example.com/new2', httpCode: 302 },
      ];

      mockService.findAll.mockResolvedValue(mockRedirects);

      const result = await controller.getAll();

      expect(result).toBe(mockRedirects);
      expect(mockService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('getById', () => {
    it('should return redirect when found', async () => {
      const mockRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/new-path',
        httpCode: 301,
      };

      mockService.findOneById.mockResolvedValue(mockRedirect);

      const result = await controller.getById('redirect-id');

      expect(result).toBe(mockRedirect);
      expect(mockService.findOneById).toHaveBeenCalledWith('redirect-id');
    });
  });

  describe('update', () => {
    it('should update redirect', async () => {
      const updateDto = { url: 'https://example.com/updated-path' };
      const mockUpdatedRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/updated-path',
        httpCode: 301,
      };

      mockService.update.mockResolvedValue(mockUpdatedRedirect);

      const result = await controller.update('redirect-id', updateDto);

      expect(result).toBe(mockUpdatedRedirect);
      expect(mockService.update).toHaveBeenCalledWith('redirect-id', updateDto);
    });
  });

  describe('deleteWithRoute', () => {
    it('should delete redirect and create page route', async () => {
      const queryDto = { pageId: 'page-id' };
      const mockRoute = {
        id: 'route-id',
        language: 'en',
        path: '/old-path',
        pageId: 'page-id',
      };

      mockService.deleteWithRoute.mockResolvedValue(mockRoute);

      const result = await controller.deleteWithRoute('redirect-id', queryDto);

      expect(result).toBe(mockRoute);
      expect(mockService.deleteWithRoute).toHaveBeenCalledWith(
        'redirect-id',
        'page-id'
      );
    });
  });
});