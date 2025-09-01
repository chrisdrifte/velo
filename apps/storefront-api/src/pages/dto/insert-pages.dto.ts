import {
  ArrayNotEmpty,
  IsArray,
  IsISO8601,
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';
import {
  IsLanguage,
  IsPathWithLeadingSlash,
  IsPlainObject,
} from '@velo/nest-helpers';

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class InsertRowDto {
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

  @ApiProperty({
    example: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  })
  @IsString()
  @Matches(/^[0-9a-f]{64}$/)
  contentHash!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  @IsISO8601()
  publishedAt!: string;
}

export class InsertPagesDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  @IsUUID('4')
  eventId!: string;

  @ApiProperty({ example: '2025-08-12T16:45:01Z' })
  @IsISO8601()
  occurredAt!: string;

  @ApiProperty({ type: [InsertRowDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => InsertRowDto)
  rows!: InsertRowDto[];
}
