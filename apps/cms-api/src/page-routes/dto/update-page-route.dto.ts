import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  ValidationArguments,
  registerDecorator,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';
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
          return value === undefined || isLanguageTag(value);
        },
      },
    });
  };
}

function IsPathWithLeadingSlashOptional() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsPathWithLeadingSlashOptional',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return value === undefined || hasLeadingSlash(value);
        },
        defaultMessage(_: ValidationArguments) {
          return 'path must start with "/"';
        },
      },
    });
  };
}

export class UpdatePageRouteDto {
  @ApiPropertyOptional({ example: 'es-ES' })
  @IsOptional()
  @IsString()
  @IsLanguage()
  language?: string;

  @ApiPropertyOptional({ example: '/Sobre' })
  @IsOptional()
  @IsString()
  @IsPathWithLeadingSlashOptional()
  path?: string;

  @ApiPropertyOptional({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  @IsOptional()
  @IsUUID('4')
  pageId?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isCanonical?: boolean;
}
