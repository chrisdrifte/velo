import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MenuItemDto {
  @ApiProperty({ example: 'home-link' })
  @IsString()
  id!: string;

  @ApiProperty({ example: 'Home' })
  @IsString()
  label!: string;

  @ApiPropertyOptional({ example: '/home' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ 
    type: () => MenuItemDto, 
    isArray: true,
    example: [] 
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  children?: MenuItemDto[];
}