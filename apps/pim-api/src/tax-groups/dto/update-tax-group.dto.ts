import { PartialType } from '@nestjs/mapped-types';
import {
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  Matches,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type as TransformType, Transform } from 'class-transformer';
import { CreateTaxGroupDto } from './create-tax-group.dto';

export class UpdateTaxGroupDto extends PartialType(CreateTaxGroupDto) {
  @ApiPropertyOptional({
    description: 'Shipping zone code (2–5 uppercase letters).',
    example: 'EU',
    minLength: 2,
    maxLength: 5,
    pattern: '^[A-Z]{2,5}$',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value
  )
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(5)
  @Matches(/^[A-Z]+$/)
  override shipping_zone?: string;

  @ApiPropertyOptional({
    description: 'Display name of the tax group.',
    example: 'EU Reduced 10%',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  override name?: string;

  @ApiPropertyOptional({
    description:
      'Tax rate as a fraction (0–1) with up to 4 decimal places (NUMERIC(6,4)).',
    example: 0.1,
    minimum: 0,
    maximum: 1,
  })
  @IsOptional()
  @TransformType(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  @Max(1)
  override rate?: number;
}
