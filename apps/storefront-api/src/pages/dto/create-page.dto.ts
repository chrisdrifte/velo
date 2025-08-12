import {
  IsBoolean,
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
  registerDecorator,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

const languageRe = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const sha256Re = /^[0-9a-f]{64}$/;

function IsLanguage() {
  return function (target: object, propertyName: string) {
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
  return function (target: object, propertyName: string) {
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
  return function (target: object, propertyName: string) {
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

  @ApiProperty({ example: 'a21f...<64 hex>...' })
  @IsString()
  @Matches(sha256Re)
  contentHash!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  @IsISO8601()
  publishedAt!: string;
}
