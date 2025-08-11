import {
  IsNumber,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Transform, Type as TransformType } from 'class-transformer';

import { ApiProperty } from '@nestjs/swagger';

export class CreateTaxGroupDto {
  @ApiProperty({
    description: 'Shipping zone code (2–5 uppercase letters).',
    example: 'ES',
    minLength: 2,
    maxLength: 5,
    pattern: '^[A-Z]{2,5}$',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value
  )
  @IsString()
  @MinLength(2)
  @MaxLength(5)
  @Matches(/^[A-Z]+$/)
  shipping_zone!: string;

  @ApiProperty({
    description: 'Display name of the tax group.',
    example: 'ES Standard 21%',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  name!: string;

  @ApiProperty({
    description:
      'Tax rate as a fraction (0–1) with up to 4 decimal places (NUMERIC(6,4)).',
    example: 0.21,
    minimum: 0,
    maximum: 1,
  })
  @TransformType(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  @Max(1)
  rate!: number;
}
