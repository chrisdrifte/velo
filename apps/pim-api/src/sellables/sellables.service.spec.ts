import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  getPgCode,
} from '@velo/pg-helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SellablesService } from './sellables.service';
import { createMockRepository } from '@velo/test-helpers';

vi.mock('@velo/pg-helpers', () => ({
  PG_FOREIGN_KEY_VIOLATION: '23503',
  PG_UNIQUE_VIOLATION: '23505',
  getPgCode: vi.fn(),
}));

describe(SellablesService.name, () => {
  let service: SellablesService;

  // repos
  let sellablesRepo: ReturnType<typeof createMockRepository>;
  let pricesRepo: ReturnType<typeof createMockRepository>;
  let availabilityRepo: ReturnType<typeof createMockRepository>;
  let zonesRepo: ReturnType<typeof createMockRepository>;

  // query builders
  const qb = () => ({
    leftJoin: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    getRawMany: vi.fn(),
    getRawOne: vi.fn(),
  });

  let sellablesQB: ReturnType<typeof qb>;
  let pricesQB: ReturnType<typeof qb>;
  let availabilityQB: ReturnType<typeof qb>;

  beforeEach(() => {
    vi.resetAllMocks();

    sellablesRepo = createMockRepository();
    pricesRepo = createMockRepository();
    availabilityRepo = createMockRepository();
    zonesRepo = createMockRepository();

    // fresh QBs per test
    sellablesQB = qb();
    pricesQB = qb();
    availabilityQB = qb();

    // wire QBs to repos
    sellablesRepo.createQueryBuilder = vi
      .fn()
      .mockImplementation(() => sellablesQB);
    pricesRepo.createQueryBuilder = vi.fn().mockImplementation(() => pricesQB);
    availabilityRepo.createQueryBuilder = vi
      .fn()
      .mockImplementation(() => availabilityQB);

    service = new SellablesService(
      sellablesRepo as any,
      pricesRepo as any,
      availabilityRepo as any,
      zonesRepo as any,
    );
  });

  // --- list ---

  it('list: maps product and bundle rows; applies limit clamp; filters by type', async () => {
    const rows = [
      {
        id: 'p1',
        type: 'product',
        ref: 'REF1',
        p_name: 'Prod',
        p_ean: '123',
        g_name: null,
      },
      {
        id: 'g1',
        type: 'bundle',
        ref: null,
        p_name: null,
        p_ean: null,
        g_name: 'Bundle',
      },
    ];
    sellablesQB.getRawMany.mockResolvedValue(rows as any);

    const result = await service.list({ limit: 999, type: 'product' } as any);

    expect(sellablesQB.limit).toHaveBeenCalledWith(200); // clamped
    expect(sellablesQB.andWhere).toHaveBeenCalledWith(
      's.type = :t',
      expect.objectContaining({ t: 'product' }),
    );
    expect(result).toEqual([
      {
        id: 'p1',
        type: 'product',
        ref: 'REF1',
        summary: { name: 'Prod', ean: '123' },
      },
      {
        id: 'g1',
        type: 'bundle',
        ref: null,
        summary: { name: 'Bundle', ean: null },
      },
    ]);
  });

  // --- getOne ---

  it('getOne: returns mapped summary when found', async () => {
    sellablesQB.getRawOne.mockResolvedValue({
      s_id: 'p1',
      s_type: 'product',
      p_name: 'Prod',
      p_ean: '123',
      g_name: null,
    });
    const out = await service.getOne('p1');
    expect(sellablesQB.andWhere).toHaveBeenCalledWith('s.id = :id', {
      id: 'p1',
    });
    expect(out).toEqual({
      id: 'p1',
      type: 'product',
      summary: { name: 'Prod', ean: '123' },
    });
  });

  it('getOne: throws NotFound when missing', async () => {
    sellablesQB.getRawOne.mockResolvedValue(null);
    await expect(service.getOne('nope')).rejects.toThrow(NotFoundException);
  });

  // --- addPrice ---

  it('addPrice: happy path creates with uppercased zone/currency and parsed date', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    zonesRepo.exist.mockResolvedValue(true as any);

    const created = { id: 'price-id' };
    pricesRepo.create.mockReturnValue(created as any);
    pricesRepo.save.mockResolvedValue(created as any);

    const dto = {
      shipping_zone: 'us',
      currency: 'eur',
      price_type: 'list',
      price: 9.99,
      published_at: '2023-01-01T00:00:00.000Z',
    };

    const result = await service.addPrice('s1', dto as any);

    expect(pricesRepo.create).toHaveBeenCalledWith({
      sellableId: 's1',
      sellableType: 'product',
      shippingZoneCode: 'US',
      currency: 'EUR',
      price: 9.99,
      priceType: 'list',
      publishedAt: new Date('2023-01-01T00:00:00.000Z'),
    });
    expect(result).toBe(created as any);
  });

  it('addPrice: throws NotFound when sellable missing', async () => {
    sellablesRepo.findOne.mockResolvedValue(null);
    await expect(
      service.addPrice('nope', {
        shipping_zone: 'US',
        currency: 'EUR',
        price_type: 'list',
        price: 1,
      } as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('addPrice: throws BadRequest when shipping zone invalid', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    zonesRepo.exist.mockResolvedValue(false as any);
    await expect(
      service.addPrice('s1', {
        shipping_zone: 'XX',
        currency: 'EUR',
        price_type: 'list',
        price: 1,
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('addPrice: maps FK and UNIQUE DB errors to HTTP exceptions', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    zonesRepo.exist.mockResolvedValue(true as any);

    pricesRepo.create.mockReturnValue({} as any);
    pricesRepo.save.mockRejectedValue(new Error('db'));

    // FK
    vi.mocked(getPgCode).mockReturnValue(PG_FOREIGN_KEY_VIOLATION);
    await expect(
      service.addPrice('s1', {
        shipping_zone: 'US',
        currency: 'EUR',
        price_type: 'list',
        price: 1,
      } as any),
    ).rejects.toThrow(BadRequestException);

    // UNIQUE
    vi.mocked(getPgCode).mockReturnValue(PG_UNIQUE_VIOLATION);
    await expect(
      service.addPrice('s1', {
        shipping_zone: 'US',
        currency: 'EUR',
        price_type: 'list',
        price: 1,
      } as any),
    ).rejects.toThrow(ConflictException);
  });

  // --- addAvailability ---

  it('addAvailability: validates quantity and shipping window; happy path', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    zonesRepo.exist.mockResolvedValue(true as any);

    const created = { id: 'a1' };
    availabilityRepo.create.mockReturnValue(created as any);
    availabilityRepo.save.mockResolvedValue(created as any);

    // shipping_min <= shipping_max ok
    const dto = {
      shipping_zone: 'us',
      type: 'in_stock',
      quantity: 5,
      shipping_min: 2,
      shipping_max: 5,
      published_at: '2023-01-01T00:00:00.000Z',
    };

    const result = await service.addAvailability('s1', dto as any);
    expect(availabilityRepo.create).toHaveBeenCalledWith({
      sellableId: 's1',
      sellableType: 'product',
      shippingZoneCode: 'US',
      type: 'in_stock',
      quantity: 5,
      shippingMin: 2,
      shippingMax: 5,
      publishedAt: new Date('2023-01-01T00:00:00.000Z'),
    });
    expect(result).toBe(created as any);
  });

  it('addAvailability: throws when not_available with non-zero quantity', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    await expect(
      service.addAvailability('s1', {
        shipping_zone: 'US',
        type: 'not_available',
        quantity: 1,
        shipping_min: 0,
        shipping_max: 0,
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('addAvailability: throws when shipping_min > shipping_max', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    await expect(
      service.addAvailability('s1', {
        shipping_zone: 'US',
        type: 'in_stock',
        quantity: 1,
        shipping_min: 5,
        shipping_max: 3,
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('addAvailability: maps FK and UNIQUE DB errors to HTTP exceptions', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    zonesRepo.exist.mockResolvedValue(true as any);

    availabilityRepo.create.mockReturnValue({} as any);
    availabilityRepo.save.mockRejectedValue(new Error('db'));

    // FK
    vi.mocked(getPgCode).mockReturnValue(PG_FOREIGN_KEY_VIOLATION);
    await expect(
      service.addAvailability('s1', {
        shipping_zone: 'US',
        type: 'in_stock',
        quantity: 1,
        shipping_min: 0,
        shipping_max: 1,
      } as any),
    ).rejects.toThrow(BadRequestException);

    // UNIQUE
    vi.mocked(getPgCode).mockReturnValue(PG_UNIQUE_VIOLATION);
    await expect(
      service.addAvailability('s1', {
        shipping_zone: 'US',
        type: 'in_stock',
        quantity: 1,
        shipping_min: 0,
        shipping_max: 1,
      } as any),
    ).rejects.toThrow(ConflictException);
  });

  it('addAvailability: throws NotFound when sellable missing', async () => {
    sellablesRepo.findOne.mockResolvedValue(null);
    await expect(
      service.addAvailability('nope', {
        shipping_zone: 'US',
        type: 'in_stock',
        quantity: 1,
        shipping_min: 0,
        shipping_max: 1,
      } as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('addAvailability: throws BadRequest when shipping zone invalid', async () => {
    sellablesRepo.findOne.mockResolvedValue({
      id: 's1',
      type: 'product',
    } as any);
    zonesRepo.exist.mockResolvedValue(false as any);
    await expect(
      service.addAvailability('s1', {
        shipping_zone: 'XX',
        type: 'in_stock',
        quantity: 1,
        shipping_min: 0,
        shipping_max: 1,
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  // --- getPrices ---

  it('getPrices: throws NotFound when sellable missing', async () => {
    sellablesRepo.exist.mockResolvedValue(false as any);
    await expect(service.getPrices('nope', {} as any)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('getPrices: applies filters (uppercasing) and orders DESC', async () => {
    sellablesRepo.exist.mockResolvedValue(true as any);
    pricesQB.getRawMany.mockResolvedValue([
      {
        shipping_zone: 'US',
        currency: 'EUR',
        price_type: 'list',
        price: 10,
        published_at: new Date('2023-01-01T00:00:00.000Z'),
      },
    ] as any);

    const out = await service.getPrices('s1', {
      shipping_zone: 'us',
      currency: 'eur',
      price_type: 'list',
    } as any);

    expect(pricesQB.where).toHaveBeenCalledWith('p.sellable_id = :id', {
      id: 's1',
    });
    expect(pricesQB.andWhere).toHaveBeenCalledWith('p.shipping_zone = :z', {
      z: 'US',
    });
    expect(pricesQB.andWhere).toHaveBeenCalledWith('p.currency = :c', {
      c: 'EUR',
    });
    expect(pricesQB.andWhere).toHaveBeenCalledWith('p.price_type = :t', {
      t: 'list',
    });
    expect(pricesQB.orderBy).toHaveBeenCalledWith('p.published_at', 'DESC');
    expect(out).toHaveLength(1);
  });

  // --- getAvailability ---

  it('getAvailability: throws NotFound when sellable missing', async () => {
    sellablesRepo.exist.mockResolvedValue(false as any);
    await expect(service.getAvailability('nope', {} as any)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('getAvailability: applies zone filter (uppercasing) and orders DESC', async () => {
    sellablesRepo.exist.mockResolvedValue(true as any);
    availabilityQB.getRawMany.mockResolvedValue([
      {
        shipping_zone: 'US',
        type: 'in_stock',
        quantity: 3,
        shipping_min: 1,
        shipping_max: 2,
        published_at: new Date('2023-01-01T00:00:00.000Z'),
      },
    ] as any);

    const out = await service.getAvailability('s1', {
      shipping_zone: 'us',
    } as any);

    expect(availabilityQB.where).toHaveBeenCalledWith('a.sellable_id = :id', {
      id: 's1',
    });
    expect(availabilityQB.andWhere).toHaveBeenCalledWith(
      'a.shipping_zone = :z',
      { z: 'US' },
    );
    expect(availabilityQB.orderBy).toHaveBeenCalledWith(
      'a.published_at',
      'DESC',
    );
    expect(out).toHaveLength(1);
  });
});
