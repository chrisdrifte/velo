import { BadRequestException, ConflictException } from '@nestjs/common';
import {
  PG_ERRORS,
  createMockRepository,
  createPgError,
} from '@velo/test-helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getPgCode, getPgDetail } from '@velo/pg-helpers';

import { ProductsService } from './products.service';

// Hoisted mocks (simple + fast)
vi.mock('@velo/nest-helpers', () => ({
  toDto: vi.fn((DtoClass, data) => data),
}));

vi.mock('@velo/pg-helpers', () => ({
  PG_UNIQUE_VIOLATION: '23505',
  PG_FOREIGN_KEY_VIOLATION: '23503',
  getPgCode: vi.fn(),
  getPgDetail: vi.fn(),
}));

describe(ProductsService.name, () => {
  let service: ProductsService;
  let repo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    vi.resetAllMocks();
    repo = createMockRepository();
    service = new ProductsService(repo as any);
  });

  // --- Create ---

  it('createProduct: saves and returns flattened DTO (core path)', async () => {
    const dto = {
      name: 'Test Product',
      ean: '1234567890123',
      data: { description: 'x' },
      taxGroupId: 1,
    };

    const saved = {
      id: 'p1',
      name: 'Test Product',
      ean: '1234567890123',
      data: { description: 'x' },
      taxGroup: { id: 1 },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    };

    repo.create.mockReturnValue(saved);
    repo.save.mockResolvedValue(saved);

    const result = await service.createProduct(dto);

    expect(repo.create).toHaveBeenCalledWith({
      name: 'Test Product',
      ean: '1234567890123',
      data: { description: 'x' },
      taxGroup: { id: 1 },
    });
    expect(repo.save).toHaveBeenCalledWith(saved);
    expect(result).toMatchObject({
      id: 'p1',
      name: 'Test Product',
      ean: '1234567890123',
      data: { description: 'x' },
      taxGroupId: 1,
      publishedAt: null,
    });
  });

  it('createProduct: UNIQUE violation on ean → ConflictException', async () => {
    const dto = { name: 'X', ean: '123', taxGroupId: 1, data: {} };

    repo.create.mockReturnValue({} as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.UNIQUE_VIOLATION));

    vi.mocked(getPgCode).mockReturnValue('23505');
    vi.mocked(getPgDetail).mockReturnValue('ean');

    await expect(service.createProduct(dto)).rejects.toThrow(ConflictException);
  });

  it('createProduct: FK violation on taxGroup → BadRequestException', async () => {
    const dto = { name: 'X', taxGroupId: 999, data: {} };

    repo.create.mockReturnValue({} as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION));

    vi.mocked(getPgCode).mockReturnValue('23503');
    vi.mocked(getPgDetail).mockReturnValue('pim_tax_groups');

    await expect(service.createProduct(dto)).rejects.toThrow(
      BadRequestException,
    );
  });

  // --- Read ---

  it('findOneById: returns flattened DTO with taxGroupId and data default', async () => {
    const stored = {
      id: 'p1',
      name: 'Prod',
      ean: null,
      data: undefined, // service should default to {}
      taxGroup: { id: 2 },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    };
    repo.findOne.mockResolvedValue(stored as any);

    const result = await service.findOneById('p1');

    expect(repo.findOne).toHaveBeenCalledWith({
      where: { id: 'p1' },
      relations: ['taxGroup'],
    });
    expect(result).toMatchObject({
      id: 'p1',
      name: 'Prod',
      ean: null,
      data: {}, // defaulted
      taxGroupId: 2,
    });
  });

  // --- Update ---

  it('updateProduct: FK violation on taxGroup → BadRequestException', async () => {
    const existing = {
      id: 'p1',
      name: 'Prod',
      ean: null,
      data: {},
      taxGroup: { id: 1 },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    };

    repo.findOne.mockResolvedValue(existing as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION));

    vi.mocked(getPgCode).mockReturnValue('23503');
    vi.mocked(getPgDetail).mockReturnValue('pim_tax_groups');

    await expect(
      service.updateProduct('p1', { taxGroupId: 999 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('updateProduct: UNIQUE violation on ean → ConflictException', async () => {
    const existing = {
      id: 'p1',
      name: 'Prod',
      ean: null,
      data: {},
      taxGroup: { id: 1 },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    };

    repo.findOne.mockResolvedValue(existing as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.UNIQUE_VIOLATION));

    vi.mocked(getPgCode).mockReturnValue('23505');
    vi.mocked(getPgDetail).mockReturnValue('ean');

    await expect(
      service.updateProduct('p1', { ean: '1234567890123' }),
    ).rejects.toThrow(ConflictException);
  });
});
