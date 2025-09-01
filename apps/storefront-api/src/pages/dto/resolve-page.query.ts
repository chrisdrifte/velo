import { IsLanguage, IsPathWithLeadingSlash } from '@velo/nest-helpers';

import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ResolvePageQuery {
  @ApiProperty({ example: 'en-GB' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ example: '/About' })
  @IsString()
  @IsPathWithLeadingSlash()
  path!: string;
}
