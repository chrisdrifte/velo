import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class MenuItemDto {
  @ApiProperty({ example: '9e0a1234-5678-9012-3456-789012345678' })
  @IsString()
  id!: string;

  @ApiProperty({ example: 'Bikes' })
  @IsString()
  label!: string;

  @ApiProperty({ example: '/bikes' })
  @IsString() // allow relative paths, do NOT use @IsUrl
  url!: string;

  @ApiProperty({ example: { category: 'navigation', weight: 100 }, required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @ApiProperty({ type: [MenuItemDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  children?: MenuItemDto[];
}