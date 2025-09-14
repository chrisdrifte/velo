import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, FindManyOptions } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import { join, dirname } from 'node:path';

import { Asset } from './asset.entity';
import { CreateAssetDto } from './dto/create-asset.dto';
import { AssetDto } from './dto/asset.dto';
import { ListAssetsDto } from './dto/list-assets.dto';
import { nodeEnv } from '@velo/env';

interface UploadedFileData {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  filename?: string;
  path?: string;
}

@Injectable()
export class AssetsService {
  private readonly uploadRoot: string;
  private readonly publicBaseUrl: string;
  private readonly maxUploadBytes: number;
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/png', 
    'image/webp',
    'image/gif'
  ];

  constructor(
    @InjectRepository(Asset) private assetsRepository: Repository<Asset>,
  ) {
    this.uploadRoot = String(nodeEnv('DAM_UPLOAD_ROOT'));
    this.publicBaseUrl = String(nodeEnv('DAM_PUBLIC_BASE_URL'));
    this.maxUploadBytes = Number(nodeEnv('DAM_MAX_UPLOAD_BYTES'));
  }

  async createAsset(
    createAssetDto: CreateAssetDto,
    file: UploadedFileData
  ): Promise<AssetDto> {
    // Validate file
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type not allowed. Allowed types: ${this.allowedMimeTypes.join(', ')}`
      );
    }

    if (file.size > this.maxUploadBytes) {
      throw new BadRequestException(
        `File too large. Maximum size: ${this.maxUploadBytes} bytes`
      );
    }

    // Generate IDs and slug
    const assetId = randomUUID();
    const groupId = createAssetDto.groupId || randomUUID();
    const nameSlug = this.slugify(this.getBaseName(file.originalname));
    const extension = this.getExtension(file.originalname);

    // Build file path using new structure: {groupId}/{language}@{size}.{extension}
    const size = 'original'; // For now, all uploads are original size
    const filePath = this.buildFilePath(groupId, createAssetDto.language, size, extension);
    const fullPath = join(this.uploadRoot, filePath);

    // Ensure directory exists
    await fs.mkdir(dirname(fullPath), { recursive: true });

    // Write file
    await fs.writeFile(fullPath, file.buffer);

    // Create database record
    const asset = this.assetsRepository.create({
      id: assetId,
      groupId,
      originalName: file.originalname,
      nameSlug,
      language: createAssetDto.language,
      format: file.mimetype,
      extension,
      sizeBytes: file.size,
    });

    const savedAsset = await this.assetsRepository.save(asset);
    return this.mapToDto(savedAsset);
  }

  async findAssets(listAssetsDto: ListAssetsDto): Promise<{
    items: AssetDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 50, groupId, language, q } = listAssetsDto;
    const skip = (page - 1) * limit;

    const options: FindManyOptions<Asset> = {
      take: limit,
      skip,
      order: { createdAt: 'DESC' },
    };

    const where: Record<string, unknown> = {};

    if (groupId) {
      where.groupId = groupId;
    }

    if (language) {
      where.language = language;
    }

    if (q) {
      where.nameSlug = ILike(`%${q}%`);
    }

    if (Object.keys(where).length > 0) {
      options.where = where;
    }

    const [assets, total] = await this.assetsRepository.findAndCount(options);

    return {
      items: assets.map(asset => this.mapToDto(asset)),
      total,
      page,
      limit,
    };
  }

  private buildFilePath(groupId: string, language: string, size: string, extension: string): string {
    return `${groupId}/${language}@${size}.${extension}`;
  }

  private buildPublicUrl(groupId: string, language: string, size: string, extension: string): string {
    const path = this.buildFilePath(groupId, language, size, extension);
    return `${this.publicBaseUrl}/${path}`;
  }

  private mapToDto(asset: Asset): AssetDto {
    const size = 'original'; // For now, all assets have original size
    return {
      id: asset.id,
      groupId: asset.groupId,
      originalName: asset.originalName,
      nameSlug: asset.nameSlug,
      language: asset.language,
      format: asset.format,
      extension: asset.extension,
      sizeBytes: asset.sizeBytes,
      urls: {
        original: this.buildPublicUrl(asset.groupId, asset.language, size, asset.extension),
      },
      createdAt: asset.createdAt.toISOString(),
    };
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private getBaseName(filename: string): string {
    const lastDotIndex = filename.lastIndexOf('.');
    return lastDotIndex === -1 ? filename : filename.substring(0, lastDotIndex);
  }

  private getExtension(filename: string): string {
    const lastDotIndex = filename.lastIndexOf('.');
    return lastDotIndex === -1 ? '' : filename.substring(lastDotIndex + 1).toLowerCase();
  }
}