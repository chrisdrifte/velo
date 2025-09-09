import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { ProductGroupsService } from './product-groups.service';
import { ProductGroup } from '../common/entities/product-group.entity';
import { ProductGroupItem } from '../common/entities/product-group-item.entity';
import { Product } from '../common/entities/product.entity';
import { GroupType } from '../common/enums/GroupType';
import { createMockRepository, createPgError, PG_ERRORS } from '@velo/test-helpers';

// Mock external dependencies
vi.mock('@velo/pg-helpers', () => ({
  PG_UNIQUE_VIOLATION: '23505',
  PG_FOREIGN_KEY_VIOLATION: '23503',
}));

describe(ProductGroupsService.name, () => {
  let service: ProductGroupsService;
  let mockGroupsRepo: ReturnType<typeof createMockRepository>;
  let mockItemsRepo: ReturnType<typeof createMockRepository>;
  let mockProductsRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockGroupsRepo = createMockRepository();
    mockItemsRepo = createMockRepository();
    mockProductsRepo = createMockRepository();

    // Add query builder methods
    mockItemsRepo.createQueryBuilder = vi.fn().mockReturnValue({
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn(),
      delete: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      execute: vi.fn(),
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getMany: vi.fn(),
    });

    service = new ProductGroupsService(
      mockGroupsRepo as any,
      mockItemsRepo as any,
      mockProductsRepo as any
    );
  });

  describe('create', () => {
    it('should create and save a new product group', async () => {
      const createDto = {
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: { description: 'Test description' },
      };
      const mockGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: { description: 'Test description' },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockGroupsRepo.create.mockReturnValue(mockGroup as ProductGroup);
      mockGroupsRepo.save.mockResolvedValue(mockGroup as ProductGroup);

      const result = await service.create(createDto);

      expect(result).toEqual({
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: { description: 'Test description' },
        createdAt: mockGroup.createdAt,
        updatedAt: mockGroup.updatedAt,
        publishedAt: null,
      });
      expect(mockGroupsRepo.create).toHaveBeenCalledWith({
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: { description: 'Test description' },
      });
      expect(mockGroupsRepo.save).toHaveBeenCalledWith(mockGroup);
    });

    it('should create group with empty data when not provided', async () => {
      const createDto = {
        type: GroupType.VARIANT,
        name: 'Test Group',
      };
      const mockGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockGroupsRepo.create.mockReturnValue(mockGroup as ProductGroup);
      mockGroupsRepo.save.mockResolvedValue(mockGroup as ProductGroup);

      const result = await service.create(createDto);

      expect(result.data).toEqual({});
      expect(mockGroupsRepo.create).toHaveBeenCalledWith({
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: {},
      });
    });
  });

  describe('findAllSummaries', () => {
    it('should return group summaries with id, type, and name', async () => {
      const mockGroups = [
        { id: 'group-1', type: GroupType.VARIANT, name: 'Group 1' },
        { id: 'group-2', type: GroupType.BUNDLE, name: 'Group 2' },
      ];

      mockGroupsRepo.find.mockResolvedValue(mockGroups as ProductGroup[]);

      const result = await service.findAllSummaries();

      expect(result).toEqual([
        { id: 'group-1', type: GroupType.VARIANT, name: 'Group 1' },
        { id: 'group-2', type: GroupType.BUNDLE, name: 'Group 2' },
      ]);
      expect(mockGroupsRepo.find).toHaveBeenCalledWith({
        select: ['id', 'type', 'name'],
        order: { createdAt: 'ASC' },
      });
    });

    it('should handle empty results', async () => {
      mockGroupsRepo.find.mockResolvedValue([]);

      const result = await service.findAllSummaries();

      expect(result).toEqual([]);
    });
  });

  describe('findOneById', () => {
    it('should return group when found', async () => {
      const mockGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: { description: 'Test description' },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockGroupsRepo.findOne.mockResolvedValue(mockGroup as ProductGroup);

      const result = await service.findOneById('group-id');

      expect(result).toEqual({
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: { description: 'Test description' },
        createdAt: mockGroup.createdAt,
        updatedAt: mockGroup.updatedAt,
        publishedAt: null,
      });
      expect(mockGroupsRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'group-id' },
      });
    });

    it('should return null when group not found', async () => {
      mockGroupsRepo.findOne.mockResolvedValue(null);

      const result = await service.findOneById('non-existent-id');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update group name', async () => {
      const existingGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Old Name',
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const updatedGroup = { ...existingGroup, name: 'New Name' };

      mockGroupsRepo.findOne.mockResolvedValue(existingGroup as ProductGroup);
      mockGroupsRepo.save.mockResolvedValue(updatedGroup as ProductGroup);

      const result = await service.update('group-id', { name: 'New Name' });

      expect(result?.name).toBe('New Name');
      expect(existingGroup.name).toBe('New Name');
    });

    it('should update group data', async () => {
      const existingGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const newData = { description: 'Updated description' };

      mockGroupsRepo.findOne.mockResolvedValue(existingGroup as ProductGroup);
      mockGroupsRepo.save.mockResolvedValue(existingGroup as ProductGroup);

      const result = await service.update('group-id', { data: newData });

      expect((existingGroup as any).data).toEqual(newData);
    });

    it('should update group type', async () => {
      const existingGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockGroupsRepo.findOne.mockResolvedValue(existingGroup as ProductGroup);
      mockGroupsRepo.save.mockResolvedValue(existingGroup as ProductGroup);

      await service.update('group-id', { type: GroupType.BUNDLE });

      expect(existingGroup.type).toBe(GroupType.BUNDLE);
    });

    it('should return null when group not found', async () => {
      mockGroupsRepo.findOne.mockResolvedValue(null);

      const result = await service.update('non-existent-id', { name: 'New Name' });

      expect(result).toBeNull();
    });

    it('should throw ConflictException on unique violation', async () => {
      const existingGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockGroupsRepo.findOne.mockResolvedValue(existingGroup as ProductGroup);
      
      const pgError = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
      (pgError as any).code = '23505';
      mockGroupsRepo.save.mockRejectedValue(pgError);

      await expect(service.update('group-id', { name: 'New Name' })).rejects.toThrow(
        ConflictException
      );
      await expect(service.update('group-id', { name: 'New Name' })).rejects.toThrow(
        'One or more products already belong to a different variant group.'
      );
    });
  });

  describe('addItem', () => {
    it('should add new item to group', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(null); // No existing item
      
      const mockItem = {
        group: { id: 'group-id' },
        product: { id: 'product-id' },
      };

      mockItemsRepo.create.mockReturnValue(mockItem as ProductGroupItem);
      mockItemsRepo.save.mockResolvedValue(mockItem as ProductGroupItem);

      const result = await service.addItem('group-id', { productId: 'product-id' });

      expect(result).toEqual({ added: true });
      expect(mockItemsRepo.create).toHaveBeenCalledWith({
        group: { id: 'group-id' },
        product: { id: 'product-id' },
      });
      expect(mockItemsRepo.save).toHaveBeenCalledWith(mockItem);
    });

    it('should return false when item already exists', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue({ id: 'existing-item' }); // Existing item

      const result = await service.addItem('group-id', { productId: 'product-id' });

      expect(result).toEqual({ added: false });
      expect(mockItemsRepo.create).not.toHaveBeenCalled();
      expect(mockItemsRepo.save).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when group or product does not exist', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(null);

      const pgError = createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION);
      (pgError as any).code = '23503';
      mockItemsRepo.save.mockRejectedValue(pgError);

      await expect(service.addItem('group-id', { productId: 'invalid-product' })).rejects.toThrow(
        BadRequestException
      );
      await expect(service.addItem('group-id', { productId: 'invalid-product' })).rejects.toThrow(
        'Invalid groupId or productId: related record does not exist.'
      );
    });

    it('should throw ConflictException when product belongs to another variant group', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.getOne.mockResolvedValue(null);

      const pgError = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
      (pgError as any).code = '23505';
      mockItemsRepo.save.mockRejectedValue(pgError);

      await expect(service.addItem('group-id', { productId: 'product-id' })).rejects.toThrow(
        ConflictException
      );
      await expect(service.addItem('group-id', { productId: 'product-id' })).rejects.toThrow(
        'Product already belongs to another variant group.'
      );
    });
  });

  describe('removeItem', () => {
    it('should remove item from group', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.execute.mockResolvedValue({ affected: 1 });

      const result = await service.removeItem('group-id', 'product-id');

      expect(result).toEqual({ removed: true });
      expect(mockQueryBuilder.delete).toHaveBeenCalled();
      expect(mockQueryBuilder.from).toHaveBeenCalledWith(ProductGroupItem);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'group_id = :groupId AND product_id = :productId',
        { groupId: 'group-id', productId: 'product-id' }
      );
    });

    it('should return false when no item was removed', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.execute.mockResolvedValue({ affected: 0 });

      const result = await service.removeItem('group-id', 'product-id');

      expect(result).toEqual({ removed: false });
    });

    it('should handle undefined affected count', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.execute.mockResolvedValue({ affected: undefined });

      const result = await service.removeItem('group-id', 'product-id');

      expect(result).toEqual({ removed: false });
    });
  });

  describe('listItems', () => {
    it('should return list of products in group', async () => {
      const mockItems = [
        {
          product: {
            id: 'product-1',
            ean: '1234567890123',
            name: 'Product 1',
          },
        },
        {
          product: {
            id: 'product-2',
            ean: null,
            name: 'Product 2',
          },
        },
      ];

      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.getMany.mockResolvedValue(mockItems);

      const result = await service.listItems('group-id');

      expect(result).toEqual([
        { id: 'product-1', ean: '1234567890123', name: 'Product 1' },
        { id: 'product-2', ean: null, name: 'Product 2' },
      ]);
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith('i.product', 'p');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('i.group_id = :groupId', { groupId: 'group-id' });
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('p.created_at', 'ASC');
    });

    it('should handle empty group', async () => {
      const mockQueryBuilder = mockItemsRepo.createQueryBuilder();
      mockQueryBuilder.getMany.mockResolvedValue([]);

      const result = await service.listItems('group-id');

      expect(result).toEqual([]);
    });
  });

  describe('ensureGroup', () => {
    it('should return group when found', async () => {
      const mockGroup = {
        id: 'group-id',
        type: GroupType.VARIANT,
        name: 'Test Group',
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockGroupsRepo.findOne.mockResolvedValue(mockGroup as ProductGroup);

      const result = await service.ensureGroup('group-id');

      expect(result).toBe(mockGroup);
    });

    it('should throw NotFoundException when group not found', async () => {
      mockGroupsRepo.findOne.mockResolvedValue(null);

      await expect(service.ensureGroup('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.ensureGroup('non-existent-id')).rejects.toThrow(
        'Group non-existent-id not found'
      );
    });
  });

  describe('ensureProduct', () => {
    it('should return product when found', async () => {
      const mockProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(mockProduct as Product);

      const result = await service.ensureProduct('product-id');

      expect(result).toBe(mockProduct);
    });

    it('should throw NotFoundException when product not found', async () => {
      mockProductsRepo.findOne.mockResolvedValue(null);

      await expect(service.ensureProduct('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.ensureProduct('non-existent-id')).rejects.toThrow(
        'Product non-existent-id not found'
      );
    });
  });
});