import { ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { PageRoutesService } from './page-routes.service';
import { PageRoute } from '../common/entities/page-route.entity';
import { Redirect } from '../common/entities/redirect.entity';
import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { createMockRepository } from '../test-helpers/database.helpers';

describe(PageRoutesService.name, () => {
  let service: PageRoutesService;
  let mockRoutesRepo: ReturnType<typeof createMockRepository>;
  let mockRedirectsRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockRoutesRepo = createMockRepository();
    mockRedirectsRepo = createMockRepository();

    service = new PageRoutesService(
      mockRoutesRepo as any,
      mockRedirectsRepo as any,
    );
  });

  describe('create', () => {
    const createDto: CreatePageRouteDto = {
      language: 'en',
      path: '/test-path',
      pageId: '11111111-1111-4111-8111-111111111111',
    };

    it('should create a new page route successfully', async () => {
      const mockEntity = { id: 'route-id', ...createDto };
      
      mockRedirectsRepo.findOne.mockResolvedValue(null);
      mockRoutesRepo.create.mockReturnValue(mockEntity as PageRoute);
      mockRoutesRepo.save.mockResolvedValue(mockEntity as PageRoute);

      const result = await service.create(createDto);

      expect(result).toEqual({
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: '11111111-1111-4111-8111-111111111111',
      });
      expect(mockRedirectsRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/test-path' },
      });
      expect(mockRoutesRepo.create).toHaveBeenCalledWith(createDto);
      expect(mockRoutesRepo.save).toHaveBeenCalledWith(mockEntity);
    });

    it('should throw ConflictException when redirect exists for same language and path', async () => {
      const existingRedirect = { id: 'redirect-id', language: 'en', path: '/test-path' };
      mockRedirectsRepo.findOne.mockResolvedValue(existingRedirect as Redirect);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
      expect(mockRedirectsRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/test-path' },
      });
      expect(mockRoutesRepo.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when unique constraint is violated', async () => {
      const mockEntity = { id: 'route-id', ...createDto };
      const dbError = new Error('Unique constraint violation');
      (dbError as any).code = '23505'; // PG_UNIQUE_VIOLATION
      (dbError as any).constraint = 'uq_cms_page_routes_per_lang_page';

      mockRedirectsRepo.findOne.mockResolvedValue(null);
      mockRoutesRepo.create.mockReturnValue(mockEntity as PageRoute);
      mockRoutesRepo.save.mockRejectedValue(dbError);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return all page routes ordered by language and path', async () => {
      const mockRoutes = [
        { id: '1', language: 'en', path: '/page1', pageId: 'page1' },
        { id: '2', language: 'fr', path: '/page2', pageId: 'page2' },
      ];
      
      mockRoutesRepo.find.mockResolvedValue(mockRoutes as PageRoute[]);

      const result = await service.findAll();

      expect(result).toEqual(mockRoutes);
      expect(mockRoutesRepo.find).toHaveBeenCalledWith({
        order: { language: 'ASC', path: 'ASC' },
      });
    });
  });

  describe('findOneById', () => {
    it('should return page route when found', async () => {
      const mockRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: 'page-id',
      };
      
      mockRoutesRepo.findOne.mockResolvedValue(mockRoute as PageRoute);

      const result = await service.findOneById('route-id');

      expect(result).toEqual(mockRoute);
      expect(mockRoutesRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'route-id' },
      });
    });

    it('should throw NotFoundException when route not found', async () => {
      mockRoutesRepo.findOne.mockResolvedValue(null);

      await expect(service.findOneById('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('update', () => {
    const updateDto: UpdatePageRouteDto = {
      pageId: '22222222-2222-4222-8222-222222222222',
    };

    it('should update page route successfully', async () => {
      const existingRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: 'old-page-id',
      };
      const updatedRoute = { ...existingRoute, pageId: updateDto.pageId };

      mockRoutesRepo.findOne.mockResolvedValue(existingRoute as PageRoute);
      mockRoutesRepo.save.mockResolvedValue(updatedRoute as PageRoute);

      const result = await service.update('route-id', updateDto);

      expect(result).toEqual({
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: '22222222-2222-4222-8222-222222222222',
      });
    });

    it('should throw NotFoundException when route not found', async () => {
      mockRoutesRepo.findOne.mockResolvedValue(null);

      await expect(service.update('non-existent-id', updateDto)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should check for conflicts when updating language or path', async () => {
      const existingRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: 'page-id',
      };
      const updateWithPath: UpdatePageRouteDto = {
        path: '/new-path',
      };

      mockRoutesRepo.findOne
        .mockResolvedValueOnce(existingRoute as PageRoute) // First call for finding the entity
        .mockResolvedValueOnce(null); // Second call for checking route clash
      mockRedirectsRepo.findOne.mockResolvedValue(null);
      mockRoutesRepo.save.mockResolvedValue({
        ...existingRoute,
        path: '/new-path',
      } as PageRoute);

      await service.update('route-id', updateWithPath);

      expect(mockRedirectsRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/new-path' },
      });
      expect(mockRoutesRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/new-path' },
      });
    });
  });

  describe('deleteWithRedirect', () => {
    it('should delete route and create redirect in transaction', async () => {
      const mockRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: 'page-id',
      };
      const mockRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/test-path',
        url: 'https://example.com',
        httpCode: 301,
      };

      const mockTransaction = vi.fn();
      const mockEntityManager = {
        getRepository: vi.fn((entity) => {
          if (entity === PageRoute) {
            return {
              findOne: vi.fn().mockResolvedValue(mockRoute),
              delete: vi.fn().mockResolvedValue({}),
            };
          }
          if (entity === Redirect) {
            return {
              findOne: vi.fn().mockResolvedValue(null),
              create: vi.fn().mockReturnValue(mockRedirect),
              save: vi.fn().mockResolvedValue(mockRedirect),
            };
          }
          return {};
        }),
      };

      mockTransaction.mockImplementation(async (callback) => {
        return callback(mockEntityManager);
      });
      mockRoutesRepo.manager = { transaction: mockTransaction };

      const result = await service.deleteWithRedirect('route-id', 'https://example.com');

      expect(result).toEqual({
        id: 'redirect-id',
        language: 'en',
        path: '/test-path',
        url: 'https://example.com',
        httpCode: 301,
      });
      expect(mockTransaction).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when route not found', async () => {
      const mockTransaction = vi.fn();
      const mockEntityManager = {
        getRepository: vi.fn(() => ({
          findOne: vi.fn().mockResolvedValue(null),
        })),
      };

      mockTransaction.mockImplementation(async (callback) => {
        return callback(mockEntityManager);
      });
      mockRoutesRepo.manager = { transaction: mockTransaction };

      await expect(
        service.deleteWithRedirect('non-existent-id', 'https://example.com')
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when redirect already exists', async () => {
      const mockRoute = {
        id: 'route-id',
        language: 'en',
        path: '/test-path',
        pageId: 'page-id',
      };
      const existingRedirect = {
        id: 'existing-redirect-id',
        language: 'en',
        path: '/test-path',
      };

      const mockTransaction = vi.fn();
      const mockEntityManager = {
        getRepository: vi.fn((entity) => {
          if (entity === PageRoute) {
            return {
              findOne: vi.fn().mockResolvedValue(mockRoute),
            };
          }
          if (entity === Redirect) {
            return {
              findOne: vi.fn().mockResolvedValue(existingRedirect),
            };
          }
          return {};
        }),
      };

      mockTransaction.mockImplementation(async (callback) => {
        return callback(mockEntityManager);
      });
      mockRoutesRepo.manager = { transaction: mockTransaction };

      await expect(
        service.deleteWithRedirect('route-id', 'https://example.com')
      ).rejects.toThrow(ConflictException);
    });
  });
});