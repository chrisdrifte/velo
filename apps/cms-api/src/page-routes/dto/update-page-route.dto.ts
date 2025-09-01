import { IsLanguage, IsPathWithLeadingSlash } from '@velo/nest-helpers';
import { IsOptional, IsString, IsUUID } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePageRouteDto {
  @ApiPropertyOptional({ example: 'es-ES' })
  @IsOptional()
  @IsString()
  @IsLanguage()
  language?: string;

  @ApiPropertyOptional({ example: '/Sobre' })
  @IsOptional()
  @IsString()
  @IsPathWithLeadingSlash()
  path?: string;

  @ApiPropertyOptional({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  @IsOptional()
  @IsUUID('4')
  pageId?: string;
}
