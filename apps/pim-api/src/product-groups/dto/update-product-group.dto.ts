import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  Validate,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';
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

export class UpdateProductGroupDto {
  @ApiPropertyOptional({
    description: `Change group type. If changed to 'bundle', a sellable will be created by trigger; if changed away from 'bundle', the sellable will be removed.`,
    enum: PimProductType,
  })
  @IsOptional()
  @IsEnum(PimProductType)
  type?: PimProductType;

  @ApiPropertyOptional({
    description: 'New name.',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({
    description: 'Replace the data object entirely (plain object only).',
  })
  @IsOptional()
  @Validate(PlainObjectConstraint)
  data?: Record<string, unknown>;
}
