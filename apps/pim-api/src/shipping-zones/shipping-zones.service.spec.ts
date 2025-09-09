import { BadRequestException, ConflictException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { ShippingZonesService } from './shipping-zones.service';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { createMockRepository, createPgError, PG_ERRORS } from '@velo/test-helpers';

// Mock external dependencies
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
  let mockRepo: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    mockRepo = createMockRepository();
    
    // Add additional methods for ShippingZonesService
    mockRepo.insert = vi.fn();
    mockRepo.findOneOrFail = vi.fn();
    
    service = new ShippingZonesService(mockRepo as any);
  });

  describe('create', () => {
    it('should create and save a new shipping zone', async () => {
      const createDto = {
        shipping_zone: 'US',
        name: 'United States',
      };
      const mockZone = {
        shipping_zone: 'US',
        name: 'United States',
      };

      mockRepo.insert.mockResolvedValue(undefined);
      mockRepo.findOneOrFail.mockResolvedValue(mockZone as ShippingZone);

      const result = await service.create(createDto);

      expect(result).toEqual({
        shipping_zone: 'US',
        name: 'United States',
      });
      expect(mockRepo.insert).toHaveBeenCalledWith({
        shipping_zone: 'US',
        name: 'United States',
      });
      expect(mockRepo.findOneOrFail).toHaveBeenCalledWith({
        where: { shipping_zone: 'US' },
      });
    });

    it('should throw ConflictException when shipping zone already exists', async () => {
      const createDto = {
        shipping_zone: 'US',
        name: 'United States',
      };

      const pgError = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
      mockRepo.insert.mockRejectedValue(pgError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23505');

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
      await expect(service.create(createDto)).rejects.toThrow(
        "Shipping zone 'US' already exists."
      );
    });

    it('should rethrow non-unique violation errors', async () => {
      const createDto = {
        shipping_zone: 'US',
        name: 'United States',
      };

      const otherError = new Error('Some other database error');
      mockRepo.insert.mockRejectedValue(otherError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('99999');

      await expect(service.create(createDto)).rejects.toThrow('Some other database error');
    });
  });

  describe('findAll', () => {
    it('should return all shipping zones ordered by shipping_zone', async () => {
      const mockZones = [
        { shipping_zone: 'EU', name: 'European Union' },
        { shipping_zone: 'US', name: 'United States' },
      ];

      mockRepo.find.mockResolvedValue(mockZones as ShippingZone[]);

      const result = await service.findAll();

      expect(result).toEqual([
        { shipping_zone: 'EU', name: 'European Union' },
        { shipping_zone: 'US', name: 'United States' },
      ]);
      expect(mockRepo.find).toHaveBeenCalledWith({ order: { shipping_zone: 'ASC' } });
    });

    it('should handle empty results', async () => {
      mockRepo.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return shipping zone when found', async () => {
      const mockZone = {
        shipping_zone: 'US',
        name: 'United States',
      };

      mockRepo.findOne.mockResolvedValue(mockZone as ShippingZone);

      const result = await service.findOne('US');

      expect(result).toEqual({
        shipping_zone: 'US',
        name: 'United States',
      });
      expect(mockRepo.findOne).toHaveBeenCalledWith({
        where: { shipping_zone: 'US' },
      });
    });

    it('should return null when shipping zone not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await service.findOne('NONEXISTENT');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update shipping zone name', async () => {
      const existingZone = {
        shipping_zone: 'US',
        name: 'Old Name',
      };
      const updatedZone = { ...existingZone, name: 'New Name' };

      mockRepo.findOne.mockResolvedValue(existingZone as ShippingZone);
      mockRepo.save.mockResolvedValue(updatedZone as ShippingZone);

      const result = await service.update('US', { name: 'New Name' });

      expect(result?.name).toBe('New Name');
      expect(existingZone.name).toBe('New Name');
      expect(mockRepo.save).toHaveBeenCalledWith(existingZone);
    });

    it('should return null when shipping zone not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await service.update('NONEXISTENT', { name: 'New Name' });

      expect(result).toBeNull();
      expect(mockRepo.save).not.toHaveBeenCalled();
    });

    it('should handle undefined name gracefully', async () => {
      const existingZone = {
        shipping_zone: 'US',
        name: 'United States',
      };

      mockRepo.findOne.mockResolvedValue(existingZone as ShippingZone);
      mockRepo.save.mockResolvedValue(existingZone as ShippingZone);

      const result = await service.update('US', {});

      expect(result?.name).toBe('United States');
      expect(existingZone.name).toBe('United States'); // Should not change
    });

    it('should not update name when explicitly undefined', async () => {
      const existingZone = {
        shipping_zone: 'US',
        name: 'United States',
      };

      mockRepo.findOne.mockResolvedValue(existingZone as ShippingZone);
      mockRepo.save.mockResolvedValue(existingZone as ShippingZone);

      const result = await service.update('US', { name: undefined });

      expect(result?.name).toBe('United States');
      expect(existingZone.name).toBe('United States'); // Should not change
    });

    it('should throw BadRequestException on unique constraint violation', async () => {
      const existingZone = {
        shipping_zone: 'US',
        name: 'United States',
      };

      mockRepo.findOne.mockResolvedValue(existingZone as ShippingZone);
      
      const pgError = createPgError(PG_ERRORS.UNIQUE_VIOLATION);
      mockRepo.save.mockRejectedValue(pgError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('23505');

      await expect(service.update('US', { name: 'New Name' })).rejects.toThrow(
        BadRequestException
      );
      await expect(service.update('US', { name: 'New Name' })).rejects.toThrow(
        'Unique constraint violated.'
      );
    });

    it('should rethrow non-unique violation errors', async () => {
      const existingZone = {
        shipping_zone: 'US',
        name: 'United States',
      };

      mockRepo.findOne.mockResolvedValue(existingZone as ShippingZone);
      
      const otherError = new Error('Some other database error');
      mockRepo.save.mockRejectedValue(otherError);

      // Mock the pg-helpers function
      const { getPgCode } = await import('@velo/pg-helpers');
      vi.mocked(getPgCode).mockReturnValue('99999');

      await expect(service.update('US', { name: 'New Name' })).rejects.toThrow(
        'Some other database error'
      );
    });
  });
});