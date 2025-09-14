import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Repository } from 'typeorm';

import { AssetsService } from './assets.service';
import { Asset } from './asset.entity';

// Mock the environment
vi.mock('@velo/env', () => ({
  nodeEnv: vi.fn((key: string) => {
    const defaults: Record<string, string> = {
      DAM_UPLOAD_ROOT: '/uploads',
      DAM_PUBLIC_BASE_URL: 'http://dam.velo.localhost',
      DAM_MAX_UPLOAD_BYTES: '26214400',
    };
    return defaults[key];
  }),
}));

// Mock fs promises
vi.mock('node:fs', () => ({
  promises: {
    mkdir: vi.fn(),
    writeFile: vi.fn(),
  },
}));

describe(AssetsService.name, () => {
  let service: AssetsService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      create: vi.fn(),
      save: vi.fn(),
      findAndCount: vi.fn(),
    } as unknown as Repository<Asset>;

    service = new AssetsService(mockRepository);
  });

  describe('createAsset', () => {
    it('should throw error if file is missing', async () => {
      const createAssetDto = { language: 'en' };
      
      await expect(
        service.createAsset(createAssetDto, undefined as any)
      ).rejects.toThrow('File is required');
    });

    it('should throw error for invalid mime type', async () => {
      const createAssetDto = { language: 'en' };
      const file = {
        mimetype: 'text/plain',
        originalname: 'test.txt',
        size: 1000,
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      await expect(
        service.createAsset(createAssetDto, file)
      ).rejects.toThrow('File type not allowed');
    });

    it('should throw error for file too large', async () => {
      const createAssetDto = { language: 'en' };
      const file = {
        mimetype: 'image/jpeg',
        originalname: 'test.jpg',
        size: 50000000, // 50MB
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      await expect(
        service.createAsset(createAssetDto, file)
      ).rejects.toThrow('File too large');
    });
  });

  describe('findAssets', () => {
    it('should return paginated assets', async () => {
      const assets = [
        {
          id: '123',
          groupId: '456',
          originalName: 'test.jpg',
          nameSlug: 'test',
          language: 'en',
          format: 'image/jpeg',
          extension: 'jpg',
          sizeBytes: 1000,
          createdAt: new Date(),
        },
      ] as Asset[];

      mockRepository.findAndCount.mockResolvedValue([assets, 1]);

      const result = await service.findAssets({ page: 1, limit: 50 });

      expect(result).toEqual({
        items: expect.arrayContaining([
          expect.objectContaining({
            id: '123',
            groupId: '456',
            originalName: 'test.jpg',
            urls: expect.objectContaining({
              original: expect.stringContaining('dam.velo.localhost'),
            }),
          }),
        ]),
        total: 1,
        page: 1,
        limit: 50,
      });
    });
  });
});