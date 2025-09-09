import { ConflictException, NotFoundException } from '@nestjs/common';
import {
  PG_ERRORS,
  createMockRepository,
  createPgError,
} from '@velo/test-helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GroupType } from '../common/enums/GroupType';
import { ProductGroupsService } from './product-groups.service';

describe(ProductGroupsService.name, () => {
  let service: ProductGroupsService;
  let groupsRepo: ReturnType<typeof createMockRepository>;
  let itemsRepo: ReturnType<typeof createMockRepository>;
  let productsRepo: ReturnType<typeof createMockRepository>;
  let qb: any;

  beforeEach(() => {
    vi.resetAllMocks();

    groupsRepo = createMockRepository();
    itemsRepo = createMockRepository();
    productsRepo = createMockRepository();

    // Minimal query builder used by addItem/removeItem/listItems
    qb = {
      where: vi.fn().mockReturnThis(),
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getOne: vi.fn(),
      getMany: vi.fn(),
      delete: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      execute: vi.fn(),
    };
    itemsRepo.createQueryBuilder.mockReturnValue(qb);

    service = new ProductGroupsService(
      groupsRepo as any,
      itemsRepo as any,
      productsRepo as any,
    );
  });

  // --- Create ---

  it('create: saves and returns DTO (core path)', async () => {
    const dto = {
      type: GroupType.VARIANT,
      name: 'Test Group',
      data: { description: 'x' },
    };
    const entity = {
      id: 'g1',
      type: GroupType.VARIANT,
      name: 'Test Group',
      data: { description: 'x' },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    };

    groupsRepo.create.mockReturnValue(entity as any);
    groupsRepo.save.mockResolvedValue(entity as any);

    const result = await service.create(dto);

    expect(groupsRepo.create).toHaveBeenCalledWith({
      type: GroupType.VARIANT,
      name: 'Test Group',
      data: { description: 'x' },
    });
    expect(groupsRepo.save).toHaveBeenCalledWith(entity);
    expect(result).toMatchObject({
      id: 'g1',
      type: GroupType.VARIANT,
      name: 'Test Group',
      data: { description: 'x' },
    });
  });

  // --- Update ---

  it('update: UNIQUE violation → ConflictException with friendly message', async () => {
    const existing = {
      id: 'g1',
      type: GroupType.VARIANT,
      name: 'Group',
      data: {},
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    };
    groupsRepo.findOne.mockResolvedValue(existing as any);

    const pgErr = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
    groupsRepo.save.mockRejectedValue(pgErr);

    await expect(service.update('g1', { name: 'New Name' })).rejects.toThrow(
      ConflictException,
    );
    await expect(service.update('g1', { name: 'New Name' })).rejects.toThrow(
      'One or more products already belong to a different variant group.',
    );
  });

  // --- addItem ---

  it('addItem: adds when not present → { added: true }', async () => {
    qb.getOne.mockResolvedValue(null); // no existing item

    const created = { group: { id: 'g1' }, product: { id: 'p1' } };
    itemsRepo.create.mockReturnValue(created as any);
    itemsRepo.save.mockResolvedValue(created as any);

    const result = await service.addItem('g1', { productId: 'p1' });

    expect(itemsRepo.create).toHaveBeenCalledWith({
      group: { id: 'g1' },
      product: { id: 'p1' },
    });
    expect(itemsRepo.save).toHaveBeenCalledWith(created);
    expect(result).toEqual({ added: true });
  });

  it('addItem: already exists → { added: false }', async () => {
    qb.getOne.mockResolvedValue({ id: 'existing' });

    const result = await service.addItem('g1', { productId: 'p1' });

    expect(result).toEqual({ added: false });
    expect(itemsRepo.create).not.toHaveBeenCalled();
  });

  it('addItem: UNIQUE violation → ConflictException with specific message', async () => {
    qb.getOne.mockResolvedValue(null);

    const pgErr = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
    itemsRepo.save.mockRejectedValue(pgErr);

    await expect(service.addItem('g1', { productId: 'p1' })).rejects.toThrow(
      ConflictException,
    );
    await expect(service.addItem('g1', { productId: 'p1' })).rejects.toThrow(
      'Product already belongs to another variant group.',
    );
  });

  // --- removeItem ---

  it('removeItem: affected 1 → { removed: true }', async () => {
    qb.execute.mockResolvedValue({ affected: 1 });

    const result = await service.removeItem('g1', 'p1');

    expect(qb.delete).toHaveBeenCalled();
    expect(qb.where).toHaveBeenCalledWith(
      'group_id = :groupId AND product_id = :productId',
      {
        groupId: 'g1',
        productId: 'p1',
      },
    );
    expect(result).toEqual({ removed: true });
  });

  // --- listItems ---

  it('listItems: returns flattened product summaries', async () => {
    qb.getMany.mockResolvedValue([
      { product: { id: 'p1', ean: '123', name: 'A' } },
      { product: { id: 'p2', ean: null, name: 'B' } },
    ]);

    const result = await service.listItems('g1');

    expect(qb.leftJoinAndSelect).toHaveBeenCalledWith('i.product', 'p');
    expect(qb.where).toHaveBeenCalledWith('i.group_id = :groupId', {
      groupId: 'g1',
    });
    expect(qb.orderBy).toHaveBeenCalledWith('p.created_at', 'ASC');
    expect(result).toEqual([
      { id: 'p1', ean: '123', name: 'A' },
      { id: 'p2', ean: null, name: 'B' },
    ]);
  });

  // --- ensure* helpers ---

  it('ensureGroup: throws NotFound when missing', async () => {
    groupsRepo.findOne.mockResolvedValue(null);

    await expect(service.ensureGroup('nope')).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.ensureGroup('nope')).rejects.toThrow(
      'Group nope not found',
    );
  });

  it('ensureProduct: throws NotFound when missing', async () => {
    productsRepo.findOne.mockResolvedValue(null);

    await expect(service.ensureProduct('nope')).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.ensureProduct('nope')).rejects.toThrow(
      'Product nope not found',
    );
  });
});
