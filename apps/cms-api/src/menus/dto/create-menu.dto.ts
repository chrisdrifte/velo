import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsLanguage } from '@velo/nest-helpers';
import { MenuItemDto } from './menu-item.dto';

export class CreateMenuDto {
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
}