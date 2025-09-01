import { IsISO8601, IsNotEmpty, IsString, Matches } from 'class-validator';
import {
  IsLanguage,
  IsPathWithLeadingSlash,
  IsPlainObject,
} from '@velo/nest-helpers';

import { ApiProperty } from '@nestjs/swagger';

export class CreatePageDto {
  @ApiProperty({ example: 'en-GB' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ example: '/About' })
  @IsString()
  @IsPathWithLeadingSlash()
  path!: string;

  @ApiProperty({ example: 'About Us' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: {
      content: [{ type: 'Heading', props: { children: 'Hello', id: 'h1' } }],
      root: {},
    },
  })
  @IsPlainObject()
  data!: Record<string, unknown>;

  @ApiProperty({ example: 'a21f...<64 hex>...' })
  @IsString()
  @Matches(/^[0-9a-f]{64}$/)
  contentHash!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  @IsISO8601()
  publishedAt!: string;
}
