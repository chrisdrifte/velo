import { ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { RedirectsService } from './redirects.service';
import { Redirect } from '../common/entities/redirect.entity';
import { PageRoute } from '../common/entities/page-route.entity';
import { CreateRedirectDto } from './dto/create-redirect.dto';
import { UpdateRedirectDto } from './dto/update-redirect.dto';
import { createMockRepository } from '../test-helpers/database.helpers';

describe(RedirectsService.name, () => {
  let service: RedirectsService;
  let mockRedirectsRepo: ReturnType<typeof createMockRepository>;
  let mockRoutesRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockRedirectsRepo = createMockRepository();
    mockRoutesRepo = createMockRepository();

    service = new RedirectsService(
      mockRedirectsRepo as any,
      mockRoutesRepo as any,
    );
  });

  describe('create', () => {
    const createDto: CreateRedirectDto = {
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/new-path',
      httpCode: 301,
    };

    it('should create a new redirect successfully', async () => {
      const mockRedirect = { id: 'redirect-id', ...createDto };
      
      mockRoutesRepo.findOne.mockResolvedValue(null);
      mockRedirectsRepo.create.mockReturnValue(mockRedirect as Redirect);
      mockRedirectsRepo.save.mockResolvedValue(mockRedirect as Redirect);

      const result = await service.create(createDto);

      expect(result).toEqual({
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/new-path',
        httpCode: 301,
      });
      expect(mockRoutesRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/old-path' },
      });
      expect(mockRedirectsRepo.create).toHaveBeenCalledWith(createDto);
      expect(mockRedirectsRepo.save).toHaveBeenCalledWith(mockRedirect);
    });

    it('should throw ConflictException when page route exists for same language and path', async () => {
      const existingRoute = { id: 'route-id', language: 'en', path: '/old-path' };
      mockRoutesRepo.findOne.mockResolvedValue(existingRoute as PageRoute);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
      expect(mockRoutesRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/old-path' },
      });
      expect(mockRedirectsRepo.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when unique constraint is violated', async () => {
      const mockRedirect = { id: 'redirect-id', ...createDto };
      const dbError = new Error('Unique constraint violation');
      (dbError as any).code = '23505'; // PG_UNIQUE_VIOLATION
      (dbError as any).constraint = 'uq_cms_redirects_lang_path';

      mockRoutesRepo.findOne.mockResolvedValue(null);
      mockRedirectsRepo.create.mockReturnValue(mockRedirect as Redirect);
      mockRedirectsRepo.save.mockRejectedValue(dbError);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return all redirects ordered by language and path', async () => {
      const mockRedirects = [
        { id: '1', language: 'en', path: '/old1', url: 'https://example.com/new1', httpCode: 301 },
        { id: '2', language: 'fr', path: '/old2', url: 'https://example.com/new2', httpCode: 302 },
      ];
      
      mockRedirectsRepo.find.mockResolvedValue(mockRedirects as Redirect[]);

      const result = await service.findAll();

      expect(result).toEqual(mockRedirects.map(r => ({
        ...r,
        url: r.url ?? null,
      })));
      expect(mockRedirectsRepo.find).toHaveBeenCalledWith({
        order: { language: 'ASC', path: 'ASC' },
      });
    });
  });

  describe('findOneById', () => {
    it('should return redirect when found', async () => {
      const mockRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/new-path',
        httpCode: 301,
      };
      
      mockRedirectsRepo.findOne.mockResolvedValue(mockRedirect as Redirect);

      const result = await service.findOneById('redirect-id');

      expect(result).toEqual(mockRedirect);
      expect(mockRedirectsRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'redirect-id' },
      });
    });

    it('should throw NotFoundException when redirect not found', async () => {
      mockRedirectsRepo.findOne.mockResolvedValue(null);

      await expect(service.findOneById('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('update', () => {
    const updateDto: UpdateRedirectDto = {
      url: 'https://example.com/updated-path',
    };

    it('should update redirect successfully', async () => {
      const existingRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/old-path',
        httpCode: 301,
      };
      const updatedRedirect = { ...existingRedirect, url: updateDto.url };

      mockRedirectsRepo.findOne.mockResolvedValue(existingRedirect as Redirect);
      mockRedirectsRepo.save.mockResolvedValue(updatedRedirect as Redirect);

      const result = await service.update('redirect-id', updateDto);

      expect(result).toEqual({
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/updated-path',
        httpCode: 301,
      });
    });

    it('should throw NotFoundException when redirect not found', async () => {
      mockRedirectsRepo.findOne.mockResolvedValue(null);

      await expect(service.update('non-existent-id', updateDto)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should check for conflicts when updating language or path', async () => {
      const existingRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/path',
        httpCode: 301,
      };
      const updateWithPath: UpdateRedirectDto = {
        path: '/new-path',
      };

      mockRedirectsRepo.findOne
        .mockResolvedValueOnce(existingRedirect as Redirect) // First call for finding the entity
        .mockResolvedValueOnce(null); // Second call for checking redirect clash
      mockRoutesRepo.findOne.mockResolvedValue(null);
      mockRedirectsRepo.save.mockResolvedValue({
        ...existingRedirect,
        path: '/new-path',
      } as Redirect);

      await service.update('redirect-id', updateWithPath);

      expect(mockRoutesRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/new-path' },
      });
      expect(mockRedirectsRepo.findOne).toHaveBeenCalledWith({
        where: { language: 'en', path: '/new-path' },
      });
    });
  });

  describe('deleteWithRoute', () => {
    it('should delete redirect and create page route in transaction', async () => {
      const mockRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/path',
        httpCode: 301,
      };
      const mockRoute = {
        id: 'route-id',
        language: 'en',
        path: '/old-path',
        pageId: 'page-id',
      };

      const mockTransaction = vi.fn();
      const mockEntityManager = {
        getRepository: vi.fn((entity) => {
          if (entity === Redirect) {
            return {
              findOne: vi.fn().mockResolvedValue(mockRedirect),
              delete: vi.fn().mockResolvedValue({}),
            };
          }
          if (entity === PageRoute) {
            return {
              findOne: vi.fn().mockResolvedValue(null),
              create: vi.fn().mockReturnValue(mockRoute),
              save: vi.fn().mockResolvedValue(mockRoute),
            };
          }
          return {};
        }),
      };

      mockTransaction.mockImplementation(async (callback) => {
        return callback(mockEntityManager);
      });
      mockRedirectsRepo.manager = { transaction: mockTransaction };

      const result = await service.deleteWithRoute('redirect-id', 'page-id');

      expect(result).toEqual({
        id: 'route-id',
        language: 'en',
        path: '/old-path',
        pageId: 'page-id',
      });
      expect(mockTransaction).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when redirect not found', async () => {
      const mockTransaction = vi.fn();
      const mockEntityManager = {
        getRepository: vi.fn(() => ({
          findOne: vi.fn().mockResolvedValue(null),
        })),
      };

      mockTransaction.mockImplementation(async (callback) => {
        return callback(mockEntityManager);
      });
      mockRedirectsRepo.manager = { transaction: mockTransaction };

      await expect(
        service.deleteWithRoute('non-existent-id', 'page-id')
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when page route already exists', async () => {
      const mockRedirect = {
        id: 'redirect-id',
        language: 'en',
        path: '/old-path',
        url: 'https://example.com/path',
        httpCode: 301,
      };
      const existingRoute = {
        id: 'existing-route-id',
        language: 'en',
        path: '/old-path',
      };

      const mockTransaction = vi.fn();
      const mockEntityManager = {
        getRepository: vi.fn((entity) => {
          if (entity === Redirect) {
            return {
              findOne: vi.fn().mockResolvedValue(mockRedirect),
            };
          }
          if (entity === PageRoute) {
            return {
              findOne: vi.fn().mockResolvedValue(existingRoute),
            };
          }
          return {};
        }),
      };

      mockTransaction.mockImplementation(async (callback) => {
        return callback(mockEntityManager);
      });
      mockRedirectsRepo.manager = { transaction: mockTransaction };

      await expect(
        service.deleteWithRoute('redirect-id', 'page-id')
      ).rejects.toThrow(ConflictException);
    });
  });
});