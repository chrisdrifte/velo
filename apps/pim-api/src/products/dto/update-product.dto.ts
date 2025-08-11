// src/pim/dto/update-product.dto.ts
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsObject, IsOptional, Matches, ValidateIf } from 'class-validator';
import {
  Type as TransformType,
  Transform as TransformValue,
} from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(
  OmitType(CreateProductDto, ['ean'] as const)
) {
  @ApiPropertyOptional({
    description:
      'Optional EAN-8 / EAN-12 / EAN-13. Send `null` to clear the EAN. Spaces/dashes are stripped before validation.',
    example: '8712345678901',
    nullable: true,
    pattern: '^(?:[0-9]{8}|[0-9]{12}|[0-9]{13})$',
  })
  @IsOptional()
  @TransformValue(({ value }) => {
    if (value === undefined || value === null) return value;
    const cleaned = String(value).replace(/\s|-/g, '');
    return cleaned.length ? cleaned : null;
  })
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @Matches(/^(?:[0-9]{8}|[0-9]{12}|[0-9]{13})$/, {
    message: 'ean must be 8, 12, or 13 digits',
  })
  ean?: string | null;

  @ApiPropertyOptional({
    description: 'Arbitrary JSON object. No enforced schema.',
    type: 'object',
    example: {},
    additionalProperties: true,
  })
  @IsOptional()
  @IsObject()
  @TransformType(() => Object)
  override data?: Record<string, unknown>;
}
