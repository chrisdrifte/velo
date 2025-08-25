import { IsString, registerDecorator } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

const languageRe = /^[a-z]{2}(?:-[A-Z]{2})?$/;

function IsLanguage() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsLanguage',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return (
            typeof value === 'string' &&
            (value == '**' || languageRe.test(value))
          );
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
