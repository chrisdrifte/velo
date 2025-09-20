import {
  Controller,
  Post,
  Get,
  Query,
  Body,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiQuery,
} from '@nestjs/swagger';

import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { AssetDto } from './dto/asset.dto';
import { ListAssetsDto } from './dto/list-assets.dto';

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

@ApiTags('assets')
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @ApiOperation({ summary: 'Upload a new asset' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Asset upload',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Image file to upload',
        },
        language: {
          type: 'string',
          example: 'en',
          description: 'Language code (e.g., en, es)',
        },
        groupId: {
          type: 'string',
          format: 'uuid',
          example: '6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7',
          description: 'Optional group ID. If not provided, a new UUID will be generated.',
        },
      },
      required: ['file', 'language'],
    },
  })
  @ApiOkResponse({
    description: 'Asset uploaded successfully',
    type: AssetDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid file type, size, or missing required fields',
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadAsset(
    @UploadedFile() file: UploadedFileData | undefined,
    @Body() createAssetDto: CreateAssetDto,
  ): Promise<AssetDto> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return this.assetsService.createAsset(createAssetDto, file);
  }

  @Get()
  @ApiOperation({ summary: 'List assets with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 50 })
  @ApiQuery({ name: 'groupId', required: false, type: String, format: 'uuid' })
  @ApiQuery({ name: 'language', required: false, type: String, example: 'en' })
  @ApiQuery({ name: 'q', required: false, type: String, example: 'banner' })
  @ApiOkResponse({
    description: 'Assets retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/AssetDto' },
        },
        total: { type: 'number', example: 42 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 50 },
      },
    },
  })
  async listAssets(@Query() listAssetsDto: ListAssetsDto) {
    return this.assetsService.findAssets(listAssetsDto);
  }
}