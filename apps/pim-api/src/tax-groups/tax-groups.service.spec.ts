import {
  PG_ERRORS,
  createMockRepository,
  createPgError,
} from '@velo/test-helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BadRequestException } from '@nestjs/common';
import { TaxGroupsService } from './tax-groups.service';
import { getPgCode } from '@velo/pg-helpers';

// Hoisted, simple mocks
vi.mock('@velo/nest-helpers', () => ({
  toDto: vi.fn((DtoClass, data) => data),
}));

vi.mock('@velo/pg-helpers', () => ({
  PG_FOREIGN_KEY_VIOLATION: '23503',
  PG_NOT_NULL_VIOLATION: '23502',
  getPgCode: vi.fn(),
}));

describe(TaxGroupsService.name, () => {
  let service: TaxGroupsService;
  let repo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    vi.resetAllMocks();
    repo = createMockRepository();
    service = new TaxGroupsService(repo as any);
  });

  // --- Create ---

  it('create: saves and returns flattened DTO (core path)', async () => {
    const dto = { shipping_zone: 'US', name: 'US Tax', rate: 0.08 };
    const entity = {
      id: 1,
      shippingZoneCode: 'US',
      shippingZone: { shipping_zone: 'US' },
      name: 'US Tax',
      rate: 0.08,
    };

    repo.create.mockReturnValue(entity as any);
    repo.save.mockResolvedValue(entity as any);

    const result = await service.create(dto);

    expect(repo.create).toHaveBeenCalledWith({
      shippingZoneCode: 'US',
      shippingZone: { shipping_zone: 'US' },
      name: 'US Tax',
      rate: 0.08,
    });
    expect(repo.save).toHaveBeenCalledWith(entity);
    expect(result).toEqual({
      id: 1,
      shipping_zone: 'US',
      name: 'US Tax',
      rate: 0.08,
    });
  });

  it('create: FK violation on shipping_zone → BadRequestException', async () => {
    const dto = { shipping_zone: 'INVALID', name: 'Invalid Tax', rate: 0.08 };

    repo.create.mockReturnValue({} as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION));
    vi.mocked(getPgCode).mockReturnValue('23503');

    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    await expect(service.create(dto)).rejects.toThrow(
      "Invalid shipping_zone 'INVALID': zone does not exist.",
    );
  });

  it('create: NOT NULL violation → BadRequestException', async () => {
    const dto = { shipping_zone: 'US', name: 'US Tax', rate: 0.08 };

    repo.create.mockReturnValue({} as any);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.NOT_NULL_VIOLATION));
    vi.mocked(getPgCode).mockReturnValue('23502');

    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    await expect(service.create(dto)).rejects.toThrow(
      'Missing required fields.',
    );
  });

  // --- Read ---

  it('findOneById: returns flattened DTO; converts string rate → number', async () => {
    const stored = {
      id: 1,
      shippingZoneCode: 'US',
      shippingZone: { shipping_zone: 'US' },
      name: 'US Tax',
      rate: '0.08', // emulate DB string
    };
    repo.findOne.mockResolvedValue(stored as any);

    const result = await service.findOneById(1);

    expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(result).toMatchObject({
      id: 1,
      shipping_zone: 'US',
      name: 'US Tax',
      rate: 0.08,
    });
    expect(typeof result?.rate).toBe('number');
  });

  // --- Update ---

  it('update: core path updates fields and returns DTO', async () => {
    const updated = {
      id: 1,
      shippingZoneCode: 'US',
      shippingZone: { shipping_zone: 'US' },
      name: 'New Name',
      rate: 0.1,
    };

    repo.exist.mockResolvedValue(true);
    repo.save.mockResolvedValue(undefined as any);
    repo.findOne.mockResolvedValue(updated as any);

    const result = await service.update(1, { name: 'New Name', rate: 0.1 });

    expect(repo.exist).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(repo.save).toHaveBeenCalledWith({
      id: 1,
      name: 'New Name',
      rate: 0.1,
    });
    expect(result).toEqual({
      id: 1,
      shipping_zone: 'US',
      name: 'New Name',
      rate: 0.1,
    });
  });

  it('update: returns null when tax group does not exist', async () => {
    repo.exist.mockResolvedValue(false);

    const result = await service.update(999, { name: 'New Name' });

    expect(result).toBeNull();
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('update: FK violation on shipping_zone → BadRequestException', async () => {
    repo.exist.mockResolvedValue(true);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION));
    vi.mocked(getPgCode).mockReturnValue('23503');

    await expect(
      service.update(1, { shipping_zone: 'INVALID' }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.update(1, { shipping_zone: 'INVALID' }),
    ).rejects.toThrow('Invalid shipping_zone: zone does not exist.');
  });

  it('update: NOT NULL violation → BadRequestException', async () => {
    repo.exist.mockResolvedValue(true);
    repo.save.mockRejectedValue(createPgError(PG_ERRORS.NOT_NULL_VIOLATION));
    vi.mocked(getPgCode).mockReturnValue('23502');

    await expect(service.update(1, { name: 'New Name' })).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.update(1, { name: 'New Name' })).rejects.toThrow(
      'Missing required fields.',
    );
  });
});
