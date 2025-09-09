import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CreateRedirectDto } from './dto/create-redirect.dto';
import { PageRoute } from '../common/entities/page-route.entity';
import { Redirect } from '../common/entities/redirect.entity';
import { RedirectsService } from './redirects.service';
import { UpdateRedirectDto } from './dto/update-redirect.dto';
import { createMockRepository } from '@velo/test-helpers';

describe(RedirectsService.name, () => {
  let service: RedirectsService;
  let redirectsRepo: ReturnType<typeof createMockRepository>;
  let routesRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    vi.resetAllMocks();
    redirectsRepo = createMockRepository();
    routesRepo = createMockRepository();
    service = new RedirectsService(redirectsRepo as any, routesRepo as any);
  });

  // --- create ---

  it('create: inserts when no page route conflict', async () => {
    const dto: CreateRedirectDto = {
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/new-path',
      httpCode: 301,
    };
    const entity = { id: 'redirect-id', ...dto };

    routesRepo.findOne.mockResolvedValue(null);
    redirectsRepo.create.mockReturnValue(entity as any);
    redirectsRepo.save.mockResolvedValue(entity as any);

    const result = await service.create(dto);

    expect(result).toEqual({
      id: 'redirect-id',
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/new-path',
      httpCode: 301,
    });
    expect(routesRepo.findOne).toHaveBeenCalledWith({
      where: { language: 'en', path: '/old-path' },
    });
  });

  it('create: throws Conflict when a page route exists for language+path', async () => {
    const dto: CreateRedirectDto = {
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/new-path',
      httpCode: 301,
    };
    routesRepo.findOne.mockResolvedValue({ id: 'r1' } as PageRoute);

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
    expect(redirectsRepo.create).not.toHaveBeenCalled();
  });

  it('create: throws Conflict on unique constraint violation', async () => {
    const dto: CreateRedirectDto = {
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/new-path',
      httpCode: 301,
    };
    const entity = { id: 'redirect-id', ...dto };
    const dbError = Object.assign(new Error('Unique constraint violation'), {
      code: '23505',
      constraint: 'uq_cms_redirects_lang_path',
    });

    routesRepo.findOne.mockResolvedValue(null);
    redirectsRepo.create.mockReturnValue(entity as any);
    redirectsRepo.save.mockRejectedValue(dbError);

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
  });

  // --- findAll ---

  it('findAll: returns redirects ordered, coalescing missing url to null', async () => {
    const rows = [
      {
        id: '1',
        language: 'en',
        path: '/old1',
        url: 'https://example.com/new1',
        httpCode: 301,
      },
      // simulate undefined url -> should become null
      {
        id: '2',
        language: 'fr',
        path: '/old2',
        /* url: undefined */ httpCode: 302,
      },
    ];
    redirectsRepo.find.mockResolvedValue(rows as any);

    const result = await service.findAll();

    expect(result).toEqual([
      {
        id: '1',
        language: 'en',
        path: '/old1',
        url: 'https://example.com/new1',
        httpCode: 301,
      },
      { id: '2', language: 'fr', path: '/old2', url: null, httpCode: 302 },
    ]);
    expect(redirectsRepo.find).toHaveBeenCalledWith({
      order: { language: 'ASC', path: 'ASC' },
    });
  });

  // --- findOneById ---

  it('findOneById: throws NotFound when missing', async () => {
    redirectsRepo.findOne.mockResolvedValue(null);
    await expect(service.findOneById('nope')).rejects.toThrow(
      NotFoundException,
    );
  });

  // --- update ---

  it('update: updates fields and returns the redirect', async () => {
    const dto: UpdateRedirectDto = { url: 'https://example.com/updated' };
    const existing = {
      id: 'redirect-id',
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/old',
      httpCode: 301,
    };
    const updated = { ...existing, url: dto.url! };

    redirectsRepo.findOne.mockResolvedValue(existing as any);
    redirectsRepo.save.mockResolvedValue(updated as any);

    const result = await service.update('redirect-id', dto);

    expect(result).toEqual({
      id: 'redirect-id',
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/updated',
      httpCode: 301,
    });
  });

  it('update: throws NotFound when redirect does not exist', async () => {
    redirectsRepo.findOne.mockResolvedValue(null);
    await expect(service.update('nope', { url: 'x' })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('update: checks route/redirect conflicts when changing path', async () => {
    const existing = {
      id: 'redirect-id',
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/old',
      httpCode: 301,
    };

    redirectsRepo.findOne
      .mockResolvedValueOnce(existing as any) // load
      .mockResolvedValueOnce(null as any); // no redirect clash
    routesRepo.findOne.mockResolvedValue(null as any);
    redirectsRepo.save.mockResolvedValue({ ...existing, path: '/new' } as any);

    await service.update('redirect-id', { path: '/new' });

    expect(routesRepo.findOne).toHaveBeenCalledWith({
      where: { language: 'en', path: '/new' },
    });
    expect(redirectsRepo.findOne).toHaveBeenCalledWith({
      where: { language: 'en', path: '/new' },
    });
  });

  // --- deleteWithRoute ---

  it('deleteWithRoute: deletes redirect and creates page route in a transaction', async () => {
    const redirect = {
      id: 'redirect-id',
      language: 'en',
      path: '/old-path',
      url: 'https://example.com/path',
      httpCode: 301,
    };
    const route = {
      id: 'route-id',
      language: 'en',
      path: '/old-path',
      pageId: 'page-id',
    };

    const txn = vi.fn();
    const em = {
      getRepository: vi.fn((entity) => {
        if (entity === Redirect) {
          return {
            findOne: vi.fn().mockResolvedValue(redirect),
            delete: vi.fn().mockResolvedValue({}),
          };
        }
        if (entity === PageRoute) {
          return {
            findOne: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockReturnValue(route),
            save: vi.fn().mockResolvedValue(route),
          };
        }
        return {};
      }),
    };

    txn.mockImplementation(async (cb) => cb(em));
    redirectsRepo.manager = { transaction: txn } as any;

    const result = await service.deleteWithRoute('redirect-id', 'page-id');

    expect(result).toEqual(route);
    expect(txn).toHaveBeenCalledTimes(1);
  });

  it('deleteWithRoute: throws NotFound when redirect is missing', async () => {
    const txn = vi.fn();
    const em = {
      getRepository: vi.fn(() => ({
        findOne: vi.fn().mockResolvedValue(null),
      })),
    };
    txn.mockImplementation(async (cb) => cb(em));
    redirectsRepo.manager = { transaction: txn } as any;

    await expect(service.deleteWithRoute('nope', 'page-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('deleteWithRoute: throws Conflict when page route already exists', async () => {
    const redirect = { id: 'redirect-id', language: 'en', path: '/old-path' };
    const txn = vi.fn();
    const em = {
      getRepository: vi.fn((entity) => {
        if (entity === Redirect) {
          return { findOne: vi.fn().mockResolvedValue(redirect) };
        }
        if (entity === PageRoute) {
          return { findOne: vi.fn().mockResolvedValue({ id: 'existing' }) };
        }
        return {};
      }),
    };
    txn.mockImplementation(async (cb) => cb(em));
    redirectsRepo.manager = { transaction: txn } as any;

    await expect(
      service.deleteWithRoute('redirect-id', 'page-id'),
    ).rejects.toThrow(ConflictException);
  });
});
