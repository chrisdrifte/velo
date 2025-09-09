import { BadRequestException, ConflictException } from '@nestjs/common';
import {
  PG_ERRORS,
  createMockRepository,
  createPgError,
} from '@velo/test-helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ShippingZonesService } from './shipping-zones.service';
import { getPgCode } from '@velo/pg-helpers';

// Hoisted, simple mocks
vi.mock('@velo/nest-helpers', () => ({
  toDto: vi.fn((DtoClass, data) => data),
  toDtoArray: vi.fn((DtoClass, data) => data),
}));

vi.mock('@velo/pg-helpers', () => ({
  PG_UNIQUE_VIOLATION: '23505',
  getPgCode: vi.fn(),
}));

describe(ShippingZonesService.name, () => {
  let service: ShippingZonesService;
  let repo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    vi.resetAllMocks();
    repo = createMockRepository();
    service = new ShippingZonesService(repo as any);
  });

  // --- Create ---

  it('create: inserts then returns the created zone (core path)', async () => {
    const dto = { shipping_zone: 'US', name: 'United States' };
    const stored = { shipping_zone: 'US', name: 'United States' };

    // insert returns undefined on success (TypeORM InsertResult not needed here)
    repo.insert.mockResolvedValue(undefined);
    repo.findOneOrFail.mockResolvedValue(stored);

    const result = await service.create(dto);

    expect(repo.insert).toHaveBeenCalledWith({
      shipping_zone: 'US',
      name: 'United States',
    });
    expect(repo.findOneOrFail).toHaveBeenCalledWith({
      where: { shipping_zone: 'US' },
    });
    expect(result).toEqual(stored);
  });

  it('create: UNIQUE violation → ConflictException with friendly message', async () => {
    const dto = { shipping_zone: 'US', name: 'United States' };

    repo.insert.mockRejectedValue(createPgError(PG_ERRORS.UNIQUE_VIOLATION));
    vi.mocked(getPgCode).mockReturnValue('23505');

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
    await expect(service.create(dto)).rejects.toThrow(
      "Shipping zone 'US' already exists.",
    );
  });

  it('create: non-unique DB error is rethrown', async () => {
    const dto = { shipping_zone: 'US', name: 'United States' };
    const otherError = new Error('Some other database error');

    repo.insert.mockRejectedValue(otherError);
    vi.mocked(getPgCode).mockReturnValue('99999');

    await expect(service.create(dto)).rejects.toThrow(
      'Some other database error',
    );
  });

  // --- Read ---

  it('findOne: returns zone by id (or null if missing handled in service)', async () => {
    const stored = { shipping_zone: 'US', name: 'United States' };
    repo.findOne.mockResolvedValue(stored as any);

    const result = await service.findOne('US');

    expect(repo.findOne).toHaveBeenCalledWith({
      where: { shipping_zone: 'US' },
    });
    expect(result).toEqual(stored);
  });

  // --- Update ---

  it('update: UNIQUE violation → BadRequestException', async () => {
    const existing = { shipping_zone: 'US', name: 'United States' };
    repo.findOne.mockResolvedValue(existing as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.UNIQUE_VIOLATION));
    vi.mocked(getPgCode).mockReturnValue('23505');

    await expect(service.update('US', { name: 'New Name' })).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.update('US', { name: 'New Name' })).rejects.toThrow(
      'Unique constraint violated.',
    );
  });

  it('update: non-unique DB error is rethrown', async () => {
    const existing = { shipping_zone: 'US', name: 'United States' };
    repo.findOne.mockResolvedValue(existing as any);

    const otherError = new Error('Some other database error');
    repo.save.mockRejectedValue(otherError);
    vi.mocked(getPgCode).mockReturnValue('99999');

    await expect(service.update('US', { name: 'New Name' })).rejects.toThrow(
      'Some other database error',
    );
  });
});
