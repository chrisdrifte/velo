import { IsArray, IsISO8601, IsString, Matches, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MenuItem } from '@velo/cms-events';

const sha256Re = /^[0-9a-f]{64}$/;

class MenuItemDto {
  @ApiProperty({ example: '9e0a1234-5678-9012-3456-789012345678' })
  @IsString()
  id!: string;

  @ApiProperty({ example: 'Bikes' })
  @IsString()
  label!: string;

  @ApiProperty({ example: 'http://example.com/bikes' })
  @IsString()
  url!: string;

  @ApiProperty({ example: { category: 'navigation' }, required: false })
  metadata?: Record<string, unknown>;

  @ApiProperty({ type: [MenuItemDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  children?: MenuItemDto[];
}

export class CreateMenuDto {
  @ApiProperty({ example: 'main-navigation' })
  @IsString()
  slug!: string;

  @ApiProperty({ example: 'Main Navigation' })
  @IsString()
  name!: string;

  @ApiProperty({ 
    type: [MenuItemDto],
    example: [
      {
        id: '9e0a1234-5678-9012-3456-789012345678',
        label: 'Bikes',
        url: 'http://example.com/bikes',
        children: [
          { 
            id: 'a1b21234-5678-9012-3456-789012345678', 
            label: 'Road', 
            url: 'http://example.com/bikes/road' 
          }
        ]
      }
    ]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  items!: MenuItem[];

  @ApiProperty({ example: 'a21fc9b2d1f4b8d8f6e9a3c5b2e8f4d7c9a1e3f5b8c2d4f6a9c1e3f5b8c2d4f' })
  @IsString()
  @Matches(sha256Re)
  contentHash!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  @IsISO8601()
  publishedAt!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  @IsISO8601()
  occurredAt!: string;
}