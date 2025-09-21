import { IsNotEmpty, IsString, IsArray, IsOptional } from 'class-validator';
import { MenuItemV1 } from '@velo/cms-events';

export class CreateMenuDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  slug!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsNotEmpty()
  data!: MenuItemV1[];
}