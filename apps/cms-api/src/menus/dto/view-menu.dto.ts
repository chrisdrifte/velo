import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { IsLanguage } from '@velo/nest-helpers';
import { MenuItemDto } from './menu-item.dto';

export class ViewMenuDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  id!: string;

  @ApiProperty({ example: 'Main Navigation' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'main-navigation' })
  @IsString()
  slug!: string;

  @ApiProperty({ example: 'en' })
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

  @ApiProperty({ example: '2023-08-12T16:45:00Z' })
  @IsString()
  updatedAt!: string;
}