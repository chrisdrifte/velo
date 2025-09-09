import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { PageRoute } from '../common/entities/page-route.entity';
import { PageRoutesService } from './page-routes.service';
import { Redirect } from '../common/entities/redirect.entity';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { createMockRepository } from '@velo/test-helpers';

describe(PageRoutesService.name, () => {
  let service: PageRoutesService;
  let routesRepo: ReturnType<typeof createMockRepository>;
  let redirectsRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    vi.resetAllMocks();
    routesRepo = createMockRepository();
    redirectsRepo = createMockRepository();
    service = new PageRoutesService(routesRepo as any, redirectsRepo as any);
  });

  // --- create ---

  it('create: creates a page route when no redirect conflict', async () => {
    const dto: CreatePageRouteDto = {
      language: 'en',
      path: '/test-path',
      pageId: '11111111-1111-4111-8111-111111111111',
    };
    const entity = { id: 'route-id', ...dto };

    redirectsRepo.findOne.mockResolvedValue(null);
    routesRepo.create.mockReturnValue(entity as any);
    routesRepo.save.mockResolvedValue(entity as any);

    const result = await service.create(dto);

    expect(result).toEqual({
      id: 'route-id',
      language: 'en',
      path: '/test-path',
      pageId: '11111111-1111-4111-8111-111111111111',
    });
    expect(redirectsRepo.findOne).toHaveBeenCalledWith({
      where: { language: 'en', path: '/test-path' },
    });
  });

  it('create: throws ConflictException if redirect exists for language+path', async () => {
    const dto: CreatePageRouteDto = {
      language: 'en',
      path: '/test-path',
      pageId: '11111111-1111-4111-8111-111111111111',
    };
    redirectsRepo.findOne.mockResolvedValue({ id: 'r1' } as Redirect);

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
    expect(routesRepo.create).not.toHaveBeenCalled();
  });

  it('create: throws ConflictException on unique constraint violation', async () => {
    const dto: CreatePageRouteDto = {
      language: 'en',
      path: '/test-path',
      pageId: '11111111-1111-4111-8111-111111111111',
    };
    const entity = { id: 'route-id', ...dto };
    const dbError = Object.assign(new Error('Unique violation'), {
      code: '23505',
      constraint: 'uq_cms_page_routes_per_lang_page',
    });

    redirectsRepo.findOne.mockResolvedValue(null);
    routesRepo.create.mockReturnValue(entity as any);
    routesRepo.save.mockRejectedValue(dbError);

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
  });

  // --- findAll ---

  it('findAll: returns routes ordered by language and path', async () => {
    const mockRoutes = [
      { id: '1', language: 'en', path: '/page1', pageId: 'page1' },
      { id: '2', language: 'fr', path: '/page2', pageId: 'page2' },
    ];
    routesRepo.find.mockResolvedValue(mockRoutes as any);

    const result = await service.findAll();

    expect(result).toEqual(mockRoutes);
    expect(routesRepo.find).toHaveBeenCalledWith({
      order: { language: 'ASC', path: 'ASC' },
    });
  });

  // --- findOneById ---

  it('findOneById: throws NotFoundException when missing', async () => {
    routesRepo.findOne.mockResolvedValue(null);
    await expect(service.findOneById('nope')).rejects.toThrow(
      NotFoundException,
    );
  });

  // --- update ---

  it('update: updates fields and returns route', async () => {
    const dto: UpdatePageRouteDto = {
      pageId: '22222222-2222-4222-8222-222222222222',
    };
    const existing = {
      id: 'route-id',
      language: 'en',
      path: '/test-path',
      pageId: 'old',
    };
    const updated = { ...existing, pageId: dto.pageId! };

    routesRepo.findOne.mockResolvedValue(existing as any);
    routesRepo.save.mockResolvedValue(updated as any);

    const result = await service.update('route-id', dto);

    expect(result).toEqual({
      id: 'route-id',
      language: 'en',
      path: '/test-path',
      pageId: '22222222-2222-4222-8222-222222222222',
    });
  });

  it('update: throws NotFoundException when route does not exist', async () => {
    routesRepo.findOne.mockResolvedValue(null);
    await expect(service.update('nope', { pageId: 'x' })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('update: checks for redirect/route conflicts when changing path', async () => {
    const existing = {
      id: 'route-id',
      language: 'en',
      path: '/test-path',
      pageId: 'page-id',
    };
    routesRepo.findOne
      .mockResolvedValueOnce(existing as any) // load existing
      .mockResolvedValueOnce(null as any); // no route clash
    redirectsRepo.findOne.mockResolvedValue(null as any);
    routesRepo.save.mockResolvedValue({ ...existing, path: '/new' } as any);

    await service.update('route-id', { path: '/new' });

    expect(redirectsRepo.findOne).toHaveBeenCalledWith({
      where: { language: 'en', path: '/new' },
    });
    expect(routesRepo.findOne).toHaveBeenCalledWith({
      where: { language: 'en', path: '/new' },
    });
  });

  // --- deleteWithRedirect ---

  it('deleteWithRedirect: deletes route and creates redirect in a transaction', async () => {
    const route = {
      id: 'route-id',
      language: 'en',
      path: '/test-path',
      pageId: 'page-id',
    };
    const redirect = {
      id: 'redirect-id',
      language: 'en',
      path: '/test-path',
      url: 'https://example.com',
      httpCode: 301,
    };

    const transaction = vi.fn();
    const em = {
      getRepository: vi.fn((entity) => {
        if (entity === PageRoute) {
          return {
            findOne: vi.fn().mockResolvedValue(route),
            delete: vi.fn().mockResolvedValue({}),
          };
        }
        if (entity === Redirect) {
          return {
            findOne: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockReturnValue(redirect),
            save: vi.fn().mockResolvedValue(redirect),
          };
        }
        return {};
      }),
    };

    transaction.mockImplementation(async (cb) => cb(em));
    routesRepo.manager = { transaction } as any;

    const result = await service.deleteWithRedirect(
      'route-id',
      'https://example.com',
    );

    expect(result).toEqual(redirect);
    expect(transaction).toHaveBeenCalledTimes(1);
  });

  it('deleteWithRedirect: throws NotFound when route is missing', async () => {
    const transaction = vi.fn();
    const em = {
      getRepository: vi.fn(() => ({
        findOne: vi.fn().mockResolvedValue(null),
      })),
    };
    transaction.mockImplementation(async (cb) => cb(em));
    routesRepo.manager = { transaction } as any;

    await expect(
      service.deleteWithRedirect('nope', 'https://example.com'),
    ).rejects.toThrow(NotFoundException);
  });

  it('deleteWithRedirect: throws Conflict when redirect already exists', async () => {
    const route = {
      id: 'route-id',
      language: 'en',
      path: '/test-path',
      pageId: 'page-id',
    };
    const transaction = vi.fn();
    const em = {
      getRepository: vi.fn((entity) => {
        if (entity === PageRoute) {
          return { findOne: vi.fn().mockResolvedValue(route) };
        }
        if (entity === Redirect) {
          return { findOne: vi.fn().mockResolvedValue({ id: 'existing' }) };
        }
        return {};
      }),
    };
    transaction.mockImplementation(async (cb) => cb(em));
    routesRepo.manager = { transaction } as any;

    await expect(
      service.deleteWithRedirect('route-id', 'https://example.com'),
    ).rejects.toThrow(ConflictException);
  });
});
