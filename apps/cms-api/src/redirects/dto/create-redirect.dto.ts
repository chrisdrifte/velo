import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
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
      },
    });
  };
}

export class CreateRedirectDto {
  @ApiProperty({ example: 'en-GB' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ example: '/Old-About' })
  @IsString()
  @IsPathWithLeadingSlash()
  path!: string;

  @ApiProperty({ example: 'https://velobikes.example/promo?utm=1' })
  @IsString()
  url!: string;

  @ApiPropertyOptional({ example: 301, default: 302 })
  @IsOptional()
  @IsInt()
  @Min(301)
  @Max(302)
  httpCode?: number;
}
