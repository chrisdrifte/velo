import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  registerDecorator,
} from 'class-validator';
import { hasLeadingSlash, isLanguageTag } from '@velo/nest-helpers';

import { ApiPropertyOptional } from '@nestjs/swagger';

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
  @ApiPropertyOptional({ example: 'en' })
  @IsOptional()
  @IsString()
  @IsLanguageOptional()
  language?: string;

  @ApiPropertyOptional({ example: '/Old-About' })
  @IsOptional()
  @IsString()
  @IsPathWithLeadingSlashOptional()
  path?: string;

  @ApiPropertyOptional({ example: 'https://example.com/promo?utm=1' })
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
