import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import {
  ValidationArguments,
  registerDecorator,
} from 'class-validator';
import { isLanguageTag } from '@velo/nest-helpers';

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

export class CreateAssetDto {
  @ApiProperty({ example: 'en' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ 
    example: '6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7',
    required: false,
    description: 'Group ID to associate the asset with. If not provided, a new UUID will be generated.'
  })
  @IsOptional()
  @IsUUID('4')
  groupId?: string;
}