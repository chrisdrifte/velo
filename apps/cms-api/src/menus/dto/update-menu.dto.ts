import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsLanguage } from '@velo/nest-helpers';
import { MenuItemDto } from './menu-item.dto';

export class UpdateMenuDto {
  @ApiPropertyOptional({ example: 'Main Navigation' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'en' })
  @IsOptional()
  @IsLanguage()
  language?: string;

  @ApiPropertyOptional({ 
    type: () => MenuItemDto, 
    isArray: true,
    example: [
      {
        id: 'home',
        label: 'Home',
        url: '/home'
      }
    ]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  data?: MenuItemDto[];
}