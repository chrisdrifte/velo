import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  Validate,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { PimProductType } from '../../common/enums/PimProductType';
import { Transform } from 'class-transformer';

function isPlainObject(value: unknown): boolean {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

class PlainObjectConstraint {
  validate(value: unknown) {
    return value === undefined || isPlainObject(value);
  }
  defaultMessage() {
    return 'data must be a plain object';
  }
}

export class CreateProductGroupDto {
  @ApiProperty({
    description: `Group type. 'variant' groups link sibling variations; 'bundle' groups are sellable.`,
    enum: PimProductType,
    example: PimProductType.VARIANT,
  })
  @IsEnum(PimProductType)
  type!: PimProductType;

  @ApiProperty({
    description: 'Human-friendly group name.',
    example: 'Comet Road Bike – Size Variants',
    maxLength: 255,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(255)
  name!: string;

  @ApiProperty({
    description:
      'Arbitrary structured data; must be a plain object (not array).',
    example: { merchandising: { colorway: 'red' } },
    required: false,
  })
  @IsOptional()
  @Validate(PlainObjectConstraint)
  data?: Record<string, unknown>;
}
