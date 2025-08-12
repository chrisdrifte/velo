import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  registerDecorator,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';
import { hasLeadingSlash } from '../../common/validation/path.validator';
import { isLanguageTag } from '../../common/validation/language.validator';

function IsLanguageOptional() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsLanguageOptional',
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
      },
    });
  };
}

export class UpdateRedirectDto {
  @ApiPropertyOptional({ example: 'en-GB' })
  @IsOptional()
  @IsString()
  @IsLanguageOptional()
  language?: string;

  @ApiPropertyOptional({ example: '/Old-About' })
  @IsOptional()
  @IsString()
  @IsPathWithLeadingSlashOptional()
  path?: string;

  @ApiPropertyOptional({ example: 'https://velobikes.example/promo?utm=1' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ example: 302 })
  @IsOptional()
  @IsInt()
  @Min(301)
  @Max(302)
  httpCode?: number;
}
