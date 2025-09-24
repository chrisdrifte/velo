import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { MenuItemDto } from './menu-item.dto';
import { IsLanguage } from '@velo/nest-helpers';

export class CreateMenuDto {
  @ApiProperty({ example: 'Main Navigation' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'main-navigation', required: false })
  @IsOptional()
  @IsString()
  slug?: string; // auto-slugify from name if omitted

  @ApiProperty({ example: 'en' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ 
    type: [MenuItemDto],
    example: [
      {
        id: '9e0a1234-5678-9012-3456-789012345678',
        label: 'Bikes',
        url: '/bikes',
        children: [
          { 
            id: 'a1b21234-5678-9012-3456-789012345678', 
            label: 'Road', 
            url: '/bikes/road' 
          }
        ]
      }
    ]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemDto)
  data!: MenuItemDto[];
}