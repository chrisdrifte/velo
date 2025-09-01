import { IsLanguage, IsPathWithLeadingSlash } from '@velo/nest-helpers';
import { IsString, IsUUID } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreatePageRouteDto {
  @ApiProperty({ example: 'es-ES' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ example: '/Sobre' })
  @IsString()
  @IsPathWithLeadingSlash()
  path!: string;

  @ApiProperty({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  @IsUUID('4')
  pageId!: string;
}
