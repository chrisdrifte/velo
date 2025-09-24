import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsLanguage } from '@velo/nest-helpers';
import { MenuItemDto } from './menu-item.dto';

export class ViewMenuDto {
  @ApiProperty({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  @IsString()
  id!: string;

  @ApiProperty({ example: 'Main Navigation' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'main-nav' })
  @IsString()
  slug!: string;

  @ApiProperty({ example: 'en' })
  @IsLanguage()
  language!: string;

  @ApiProperty({ 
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
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  data!: MenuItemDto[];

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  @IsString()
  updatedAt!: string;
}