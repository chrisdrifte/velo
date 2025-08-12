import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsISO8601,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  Min,
  ValidateNested,
  registerDecorator,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

const languageRe = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const sha256Re = /^[0-9a-f]{64}$/;

function IsLanguage() {
  return (target: object, propertyName: string) => {
    registerDecorator({
      name: 'IsLanguage',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && languageRe.test(value);
        },
      },
    });
  };
}

function IsPathWithLeadingSlash() {
  return (target: object, propertyName: string) => {
    registerDecorator({
      name: 'IsPathWithLeadingSlash',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && value.startsWith('/');
        },
      },
    });
  };
}

function IsPlainObject() {
  return (target: object, propertyName: string) => {
    registerDecorator({
      name: 'IsPlainObject',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return (
            typeof value === 'object' && value !== null && !Array.isArray(value)
          );
        },
      },
    });
  };
}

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
      content: [
        { type: 'HeadingBlock', props: { children: 'Hello', id: 'h1' } },
      ],
      root: {},
    },
  })
  @IsPlainObject()
  data!: Record<string, unknown>;

  @ApiProperty({ example: true })
  @IsBoolean()
  isCanonical!: boolean;

  @ApiProperty({
    example: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  })
  @IsString()
  @Matches(sha256Re)
  contentHash!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  @IsISO8601()
  publishedAt!: string;
}

export class InsertPagesDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  @IsUUID('4')
  eventId!: string;

  @ApiProperty({ example: '22222222-2222-4222-8222-222222222222' })
  @IsUUID('4')
  pageId!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(0)
  pageVersion!: number;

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
