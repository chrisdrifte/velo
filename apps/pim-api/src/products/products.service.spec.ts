import { BadRequestException, ConflictException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { ProductsService } from './products.service';
import { Product } from '../common/entities/product.entity';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { createMockRepository, createPgError, PG_ERRORS } from '@velo/test-helpers';

// Mock external dependencies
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
  let mockProductsRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockProductsRepo = createMockRepository();
    
    service = new ProductsService(mockProductsRepo as any);
  });

  describe('createProduct', () => {
    it('should create and save a new product', async () => {
      const createDto = {
        name: 'Test Product',
        ean: '1234567890123',
        data: { description: 'Test description' },
        taxGroupId: 1,
      };
      const mockProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: '1234567890123',
        data: { description: 'Test description' },
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.create.mockReturnValue(mockProduct as Product);
      mockProductsRepo.save.mockResolvedValue(mockProduct as Product);

      const result = await service.createProduct(createDto);

      expect(result).toEqual({
        id: 'product-id',
        ean: '1234567890123',
        name: 'Test Product',
        data: { description: 'Test description' },
        taxGroupId: 1,
        createdAt: mockProduct.createdAt,
        updatedAt: mockProduct.updatedAt,
        publishedAt: null,
      });
      expect(mockProductsRepo.create).toHaveBeenCalledWith({
        ean: '1234567890123',
        name: 'Test Product',
        data: { description: 'Test description' },
        taxGroup: { id: 1 },
      });
      expect(mockProductsRepo.save).toHaveBeenCalledWith(mockProduct);
    });

    it('should create product with null EAN when not provided', async () => {
      const createDto = {
        name: 'Test Product',
        taxGroupId: 1,
      };
      const mockProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.create.mockReturnValue(mockProduct as Product);
      mockProductsRepo.save.mockResolvedValue(mockProduct as Product);

      const result = await service.createProduct(createDto);

      expect(result.ean).toBeNull();
      expect(mockProductsRepo.create).toHaveBeenCalledWith({
        ean: null,
        name: 'Test Product',
        data: {},
        taxGroup: { id: 1 },
      });
    });

    it('should reload product with relations when taxGroup is missing', async () => {
      const createDto = {
        name: 'Test Product',
        taxGroupId: 1,
      };
      const savedProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const reloadedProduct = {
        ...savedProduct,
        taxGroup: { id: 1 },
      };

      mockProductsRepo.create.mockReturnValue(savedProduct as Product);
      mockProductsRepo.save.mockResolvedValue(savedProduct as Product);
      mockProductsRepo.findOne.mockResolvedValue(reloadedProduct as Product);

      const result = await service.createProduct(createDto);

      expect(result.taxGroupId).toBe(1);
      expect(mockProductsRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'product-id' },
        relations: ['taxGroup'],
      });
    });

    it('should throw ConflictException when EAN already exists', async () => {
      const createDto = {
        name: 'Test Product',
        ean: '1234567890123',
        taxGroupId: 1,
      };

      const pgError = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
      mockProductsRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers functions
      const { getPgCode, getPgDetail } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23505');
      vi.mocked(getPgDetail).mockReturnValue('ean');

      await expect(service.createProduct(createDto)).rejects.toThrow(
        ConflictException
      );
      await expect(service.createProduct(createDto)).rejects.toThrow(
        'A product with this EAN already exists.'
      );
    });

    it('should throw BadRequestException when tax group does not exist', async () => {
      const createDto = {
        name: 'Test Product',
        taxGroupId: 999,
      };

      const pgError = createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION);
      mockProductsRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers functions
      const { getPgCode, getPgDetail } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23503');
      vi.mocked(getPgDetail).mockReturnValue('pim_tax_groups');

      await expect(service.createProduct(createDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.createProduct(createDto)).rejects.toThrow(
        'Invalid taxGroupId: tax group does not exist.'
      );
    });
  });

  describe('findAllSummaries', () => {
    it('should return product summaries with id, name, and ean', async () => {
      const mockProducts = [
        { id: 'product-1', name: 'Product 1', ean: '1234567890123' },
        { id: 'product-2', name: 'Product 2', ean: null },
      ];

      mockProductsRepo.find.mockResolvedValue(mockProducts as Product[]);

      const result = await service.findAllSummaries();

      expect(result).toEqual([
        { id: 'product-1', name: 'Product 1', ean: '1234567890123' },
        { id: 'product-2', name: 'Product 2', ean: null },
      ]);
      expect(mockProductsRepo.find).toHaveBeenCalledWith({
        select: ['id', 'ean', 'name'],
        order: { createdAt: 'ASC' },
      });
    });

    it('should handle empty results', async () => {
      mockProductsRepo.find.mockResolvedValue([]);

      const result = await service.findAllSummaries();

      expect(result).toEqual([]);
    });
  });

  describe('findOneById', () => {
    it('should return product when found', async () => {
      const mockProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: '1234567890123',
        data: { description: 'Test description' },
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(mockProduct as Product);

      const result = await service.findOneById('product-id');

      expect(result).toEqual({
        id: 'product-id',
        ean: '1234567890123',
        name: 'Test Product',
        data: { description: 'Test description' },
        taxGroupId: 1,
        createdAt: mockProduct.createdAt,
        updatedAt: mockProduct.updatedAt,
        publishedAt: null,
      });
      expect(mockProductsRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'product-id' },
        relations: ['taxGroup'],
      });
    });

    it('should return null when product not found', async () => {
      mockProductsRepo.findOne.mockResolvedValue(null);

      const result = await service.findOneById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should handle missing data field gracefully', async () => {
      const mockProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(mockProduct as Product);

      const result = await service.findOneById('product-id');

      expect(result?.data).toEqual({});
    });
  });

  describe('findOneByEan', () => {
    it('should return product when found by EAN', async () => {
      const mockProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: '1234567890123',
        data: { description: 'Test description' },
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(mockProduct as Product);

      const result = await service.findOneByEan('1234567890123');

      expect(result).toEqual({
        id: 'product-id',
        ean: '1234567890123',
        name: 'Test Product',
        data: { description: 'Test description' },
        taxGroupId: 1,
        createdAt: mockProduct.createdAt,
        updatedAt: mockProduct.updatedAt,
        publishedAt: null,
      });
      expect(mockProductsRepo.findOne).toHaveBeenCalledWith({
        where: { ean: '1234567890123' },
        relations: ['taxGroup'],
      });
    });

    it('should return null when product not found by EAN', async () => {
      mockProductsRepo.findOne.mockResolvedValue(null);

      const result = await service.findOneByEan('non-existent-ean');

      expect(result).toBeNull();
    });
  });

  describe('updateProduct', () => {
    it('should update product name', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Old Name',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const updatedProduct = { ...existingProduct, name: 'New Name' };

      mockProductsRepo.findOne.mockResolvedValue(existingProduct as Product);
      mockProductsRepo.save.mockResolvedValue(updatedProduct as Product);

      const result = await service.updateProduct('product-id', { name: 'New Name' });

      expect(result?.name).toBe('New Name');
      expect(existingProduct.name).toBe('New Name');
    });

    it('should update product EAN', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const updatedProduct = { ...existingProduct, ean: '1234567890123' };

      mockProductsRepo.findOne.mockResolvedValue(existingProduct as Product);
      mockProductsRepo.save.mockResolvedValue(updatedProduct as Product);

      const result = await service.updateProduct('product-id', { ean: '1234567890123' });

      expect(result?.ean).toBe('1234567890123');
      expect(existingProduct.ean).toBe('1234567890123');
    });

    it('should update product data', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const newData = { description: 'Updated description' };

      mockProductsRepo.findOne.mockResolvedValue(existingProduct as Product);
      mockProductsRepo.save.mockResolvedValue(existingProduct as Product);

      const result = await service.updateProduct('product-id', { data: newData });

      expect((existingProduct as any).data).toEqual(newData);
    });

    it('should update product tax group', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(existingProduct as Product);
      mockProductsRepo.save.mockResolvedValue(existingProduct as Product);

      await service.updateProduct('product-id', { taxGroupId: 2 });

      expect(existingProduct.taxGroup).toEqual({ id: 2 });
    });

    it('should return null when product not found', async () => {
      mockProductsRepo.findOne.mockResolvedValue(null);

      const result = await service.updateProduct('non-existent-id', { name: 'New Name' });

      expect(result).toBeNull();
    });

    it('should reload product with relations when taxGroup is missing after save', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };
      const savedProduct = { ...existingProduct, taxGroup: undefined };
      const reloadedProduct = { ...existingProduct, taxGroup: { id: 1 } };

      mockProductsRepo.findOne
        .mockResolvedValueOnce(existingProduct as Product)
        .mockResolvedValueOnce(reloadedProduct as Product);
      mockProductsRepo.save.mockResolvedValue(savedProduct as Product);

      const result = await service.updateProduct('product-id', { name: 'New Name' });

      expect(result?.taxGroupId).toBe(1);
      expect(mockProductsRepo.findOne).toHaveBeenCalledTimes(2);
    });

    it('should throw ConflictException when updated EAN already exists', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(existingProduct as Product);
      
      const pgError = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
      mockProductsRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers functions
      const { getPgCode, getPgDetail } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23505');
      vi.mocked(getPgDetail).mockReturnValue('ean');

      await expect(service.updateProduct('product-id', { ean: '1234567890123' })).rejects.toThrow(
        ConflictException
      );
    });

    it('should throw BadRequestException when updated tax group does not exist', async () => {
      const existingProduct = {
        id: 'product-id',
        name: 'Test Product',
        ean: null,
        data: {},
        taxGroup: { id: 1 },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: null,
      };

      mockProductsRepo.findOne.mockResolvedValue(existingProduct as Product);
      
      const pgError = createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION);
      mockProductsRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers functions
      const { getPgCode, getPgDetail } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23503');
      vi.mocked(getPgDetail).mockReturnValue('pim_tax_groups');

      await expect(service.updateProduct('product-id', { taxGroupId: 999 })).rejects.toThrow(
        BadRequestException
      );
    });
  });
});