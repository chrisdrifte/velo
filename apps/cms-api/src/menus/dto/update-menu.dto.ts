import { IsOptional, IsString, IsArray, ValidateNested, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';
import { IsLanguage } from '@velo/nest-helpers';
import { ApiProperty } from '@nestjs/swagger';

class MenuItemDto {
  @ApiProperty({ example: 'home-item' })
  @IsString()
  id!: string;

  @ApiProperty({ example: 'Home' })
  @IsString()
  label!: string;

  @ApiProperty({ example: 'https://example.com' })
  @IsUrl()
  url!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  metadata?: Record<string, unknown>;

  @ApiProperty({ type: [MenuItemDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  children?: MenuItemDto[];
}

export class UpdateMenuDto {
  @ApiProperty({ example: 'Header Menu', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'header-menu', required: false })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'en', required: false })
  @IsString()
  @IsLanguage()
  @IsOptional()
  language?: string;

  @ApiProperty({ type: [MenuItemDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  @IsOptional()
  data?: MenuItemDto[];
}