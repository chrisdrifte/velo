import { IsNotEmpty, IsString, IsArray, ValidateNested, IsOptional } from 'class-validator';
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

  @ApiProperty({ example: '/home', required: false })
  @IsOptional()
  @IsString()
  url?: string;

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

export class CreateMenuDto {
  @ApiProperty({ example: 'Header Menu' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'header-menu', required: false })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ example: 'en' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ type: [MenuItemDto], example: [] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  data!: MenuItemDto[];
}