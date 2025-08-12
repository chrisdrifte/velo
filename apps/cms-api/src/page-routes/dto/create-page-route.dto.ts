import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  ValidationArguments,
  registerDecorator,
} from 'class-validator';

import { hasLeadingSlash } from '../../common/validation/path.validator';
import { isLanguageTag } from '../../common/validation/language.validator';

function IsLanguage() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsLanguage',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return isLanguageTag(value);
        },
        defaultMessage(_: ValidationArguments) {
          return 'language must match xx or xx-XX';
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
          return hasLeadingSlash(value);
        },
        defaultMessage() {
          return 'path must start with "/"';
        },
      },
    });
  };
}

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

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isCanonical?: boolean;
}
