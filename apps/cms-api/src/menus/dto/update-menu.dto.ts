import { IsOptional, IsString, IsArray } from 'class-validator';
import { MenuItemV1 } from '@velo/cms-events';

export class UpdateMenuDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  data?: MenuItemV1[];
}