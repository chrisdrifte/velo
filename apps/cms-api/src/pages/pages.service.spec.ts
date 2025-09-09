import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotFoundException } from '@nestjs/common';
import { PagesService } from './pages.service';
import { createMockRepository } from '@velo/test-helpers';

// Stable IDs + hashing
vi.mock('node:crypto', () => ({
  randomUUID: vi.fn(() => 'mock-uuid'),
}));
vi.mock('@velo/helpers', () => ({
  sha256Hex: vi.fn(() => Promise.resolve('mock-hash')),
  stableStringify: vi.fn(() => 'mock-stringify'),
}));

describe(PagesService.name, () => {
  let service: PagesService;
  let pagesRepo: ReturnType<typeof createMockRepository>;
  let routesRepo: ReturnType<typeof createMockRepository>;
  let rabbit: { publishJson: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    vi.resetAllMocks();
    pagesRepo = createMockRepository();
    routesRepo = createMockRepository();
    rabbit = { publishJson: vi.fn() };
    service = new PagesService(
      pagesRepo as any,
      routesRepo as any,
      rabbit as any,
    );
  });

  // --- createPage ---

  it('createPage: saves and returns the new page', async () => {
    const name = 'Test Page';
    const data = { content: [], root: {} };
    const entity = { id: 'page-id', name, data };

    pagesRepo.create.mockReturnValue(entity as any);
    pagesRepo.save.mockResolvedValue(entity as any);

    const result = await service.createPage(name, data);

    expect(result).toBe(entity);
    expect(pagesRepo.create).toHaveBeenCalledWith({ name, data });
    expect(pagesRepo.save).toHaveBeenCalledWith(entity);
  });

  // --- findOneById ---

  it('findOneById: returns only name + data, defaulting data to {}', async () => {
    pagesRepo.findOne.mockResolvedValue({
      name: 'P' /* data missing */,
    } as any);

    const result = await service.findOneById('page-id');

    expect(pagesRepo.findOne).toHaveBeenCalledWith({
      where: { id: 'page-id' },
      select: ['name', 'data'],
    });
    expect(result).toEqual({ name: 'P', data: {} });
  });

  it('findOneById: returns null when not found', async () => {
    pagesRepo.findOne.mockResolvedValue(null);

    const result = await service.findOneById('nope');

    expect(result).toBeNull();
  });

  // --- updatePage ---

  it('updatePage: updates fields and returns DTO; null when missing', async () => {
    const existing = {
      id: 'page-id',
      name: 'Old',
      data: { content: [], root: {} },
    };
    const updated = { ...existing, name: 'New' };

    // success path
    pagesRepo.findOne.mockResolvedValueOnce(existing as any);
    pagesRepo.save.mockResolvedValueOnce(updated as any);

    const ok = await service.updatePage('page-id', { name: 'New' });
    expect(ok).toEqual({ name: 'New', data: { content: [], root: {} } });

    // not found path
    pagesRepo.findOne.mockResolvedValueOnce(null as any);
    const nope = await service.updatePage('missing', { name: 'X' });
    expect(nope).toBeNull();
  });

  // --- publishPage ---

  it('publishPage: builds event, publishes with headers, returns payload', async () => {
    const page = {
      id: 'page-id',
      name: 'Test Page',
      data: { content: [], root: {} },
    };
    const routes = [
      { language: 'en', path: '/test', pageId: 'page-id' },
      { language: 'fr', path: '/test-fr', pageId: 'page-id' },
    ];
    pagesRepo.findOne.mockResolvedValue(page as any);
    routesRepo.find.mockResolvedValue(routes as any);
    rabbit.publishJson.mockResolvedValue(undefined);

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2023-01-01T00:00:00.000Z'));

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

    expect(rabbit.publishJson).toHaveBeenCalledWith(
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
      },
    );

    vi.useRealTimers();
  });

  it('publishPage: throws NotFound when page is missing', async () => {
    pagesRepo.findOne.mockResolvedValue(null);
    await expect(service.publishPage('nope')).rejects.toThrow(
      NotFoundException,
    );
  });
});
