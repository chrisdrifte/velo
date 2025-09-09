import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { TaxGroupsService } from './tax-groups.service';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { createMockRepository, createPgError, PG_ERRORS } from '@velo/test-helpers';

// Mock external dependencies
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
  let mockRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockRepo = createMockRepository();
    
    service = new TaxGroupsService(mockRepo as any);
  });

  describe('create', () => {
    it('should create and save a new tax group', async () => {
      const createDto = {
        shipping_zone: 'US',
        name: 'US Tax',
        rate: 0.08,
      };
      const mockTaxGroup = {
        id: 1,
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'US Tax',
        rate: 0.08,
      };

      mockRepo.create.mockReturnValue(mockTaxGroup as TaxGroup);
      mockRepo.save.mockResolvedValue(mockTaxGroup as TaxGroup);

      const result = await service.create(createDto);

      expect(result).toEqual({
        id: 1,
        shipping_zone: 'US',
        name: 'US Tax',
        rate: 0.08,
      });
      expect(mockRepo.create).toHaveBeenCalledWith({
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'US Tax',
        rate: 0.08,
      });
      expect(mockRepo.save).toHaveBeenCalledWith(mockTaxGroup);
    });

    it('should throw BadRequestException when shipping zone does not exist', async () => {
      const createDto = {
        shipping_zone: 'INVALID',
        name: 'Invalid Tax',
        rate: 0.08,
      };

      const pgError = createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION);
      mockRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23503');

      await expect(service.create(createDto)).rejects.toThrow(BadRequestException);
      await expect(service.create(createDto)).rejects.toThrow(
        "Invalid shipping_zone 'INVALID': zone does not exist."
      );
    });

    it('should throw BadRequestException when required fields are missing', async () => {
      const createDto = {
        shipping_zone: 'US',
        name: 'US Tax',
        rate: 0.08,
      };

      const pgError = createPgError(PG_ERRORS.NOT_NULL_VIOLATION);
      mockRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23502');

      await expect(service.create(createDto)).rejects.toThrow(BadRequestException);
      await expect(service.create(createDto)).rejects.toThrow('Missing required fields.');
    });
  });

  describe('findAll', () => {
    it('should return all tax groups ordered by id', async () => {
      const mockTaxGroups = [
        {
          id: 1,
          shippingZoneCode: 'US',
          shippingZone: { shipping_zone: 'US' },
          name: 'US Tax',
          rate: 0.08,
        },
        {
          id: 2,
          shippingZoneCode: 'EU',
          name: 'EU Tax',
          rate: 0.20,
        },
      ];

      mockRepo.find.mockResolvedValue(mockTaxGroups as TaxGroup[]);

      const result = await service.findAll();

      expect(result).toEqual([
        {
          id: 1,
          shipping_zone: 'US',
          name: 'US Tax',
          rate: 0.08,
        },
        {
          id: 2,
          shipping_zone: 'EU',
          name: 'EU Tax',
          rate: 0.20,
        },
      ]);
      expect(mockRepo.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
    });

    it('should handle empty results', async () => {
      mockRepo.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });

    it('should handle missing shipping zone gracefully', async () => {
      const mockTaxGroups = [
        {
          id: 1,
          name: 'Tax without zone',
          rate: 0.10,
        },
      ];

      mockRepo.find.mockResolvedValue(mockTaxGroups as TaxGroup[]);

      const result = await service.findAll();

      expect(result[0].shipping_zone).toBe('');
    });
  });

  describe('findOneById', () => {
    it('should return tax group when found', async () => {
      const mockTaxGroup = {
        id: 1,
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'US Tax',
        rate: 0.08,
      };

      mockRepo.findOne.mockResolvedValue(mockTaxGroup as TaxGroup);

      const result = await service.findOneById(1);

      expect(result).toEqual({
        id: 1,
        shipping_zone: 'US',
        name: 'US Tax',
        rate: 0.08,
      });
      expect(mockRepo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });

    it('should return null when tax group not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await service.findOneById(999);

      expect(result).toBeNull();
    });

    it('should handle rate conversion from database', async () => {
      const mockTaxGroup = {
        id: 1,
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'US Tax',
        rate: '0.08', // Rate as string from database
      };

      mockRepo.findOne.mockResolvedValue(mockTaxGroup as any);

      const result = await service.findOneById(1);

      expect(result?.rate).toBe(0.08);
      expect(typeof result?.rate).toBe('number');
    });
  });

  describe('update', () => {
    it('should update tax group name', async () => {
      const existingTaxGroup = {
        id: 1,
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'Old Name',
        rate: 0.08,
      };
      const updatedTaxGroup = { ...existingTaxGroup, name: 'New Name' };

      mockRepo.exist.mockResolvedValue(true);
      mockRepo.save.mockResolvedValue(undefined);
      mockRepo.findOne.mockResolvedValue(updatedTaxGroup as TaxGroup);

      const result = await service.update(1, { name: 'New Name' });

      expect(result?.name).toBe('New Name');
      expect(mockRepo.save).toHaveBeenCalledWith({
        id: 1,
        name: 'New Name',
      });
    });

    it('should update tax group rate', async () => {
      const existingTaxGroup = {
        id: 1,
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'US Tax',
        rate: 0.10,
      };

      mockRepo.exist.mockResolvedValue(true);
      mockRepo.save.mockResolvedValue(undefined);
      mockRepo.findOne.mockResolvedValue(existingTaxGroup as TaxGroup);

      const result = await service.update(1, { rate: 0.10 });

      expect(result?.rate).toBe(0.10);
      expect(mockRepo.save).toHaveBeenCalledWith({
        id: 1,
        rate: 0.10,
      });
    });

    it('should update tax group shipping zone', async () => {
      const existingTaxGroup = {
        id: 1,
        shippingZoneCode: 'EU',
        shippingZone: { shipping_zone: 'EU' },
        name: 'EU Tax',
        rate: 0.20,
      };

      mockRepo.exist.mockResolvedValue(true);
      mockRepo.save.mockResolvedValue(undefined);
      mockRepo.findOne.mockResolvedValue(existingTaxGroup as TaxGroup);

      const result = await service.update(1, { shipping_zone: 'EU' });

      expect(result?.shipping_zone).toBe('EU');
      expect(mockRepo.save).toHaveBeenCalledWith({
        id: 1,
        shippingZoneCode: 'EU',
        shippingZone: { shipping_zone: 'EU' },
      });
    });

    it('should return null when tax group does not exist', async () => {
      mockRepo.exist.mockResolvedValue(false);

      const result = await service.update(999, { name: 'New Name' });

      expect(result).toBeNull();
      expect(mockRepo.save).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when updated shipping zone does not exist', async () => {
      mockRepo.exist.mockResolvedValue(true);
      
      const pgError = createPgError(PG_ERRORS.FOREIGN_KEY_VIOLATION);
      mockRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23503');

      await expect(service.update(1, { shipping_zone: 'INVALID' })).rejects.toThrow(
        BadRequestException
      );
      await expect(service.update(1, { shipping_zone: 'INVALID' })).rejects.toThrow(
        'Invalid shipping_zone: zone does not exist.'
      );
    });

    it('should throw BadRequestException when required fields are missing', async () => {
      mockRepo.exist.mockResolvedValue(true);
      
      const pgError = createPgError(PG_ERRORS.NOT_NULL_VIOLATION);
      mockRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23502');

      await expect(service.update(1, { name: 'New Name' })).rejects.toThrow(
        BadRequestException
      );
      await expect(service.update(1, { name: 'New Name' })).rejects.toThrow(
        'Missing required fields.'
      );
    });

    it('should handle undefined fields gracefully', async () => {
      const existingTaxGroup = {
        id: 1,
        shippingZoneCode: 'US',
        shippingZone: { shipping_zone: 'US' },
        name: 'US Tax',
        rate: 0.08,
      };

      mockRepo.exist.mockResolvedValue(true);
      mockRepo.save.mockResolvedValue(undefined);
      mockRepo.findOne.mockResolvedValue(existingTaxGroup as TaxGroup);

      const result = await service.update(1, {});

      expect(result?.name).toBe('US Tax');
      expect(mockRepo.save).toHaveBeenCalledWith({ id: 1 });
    });
  });
});