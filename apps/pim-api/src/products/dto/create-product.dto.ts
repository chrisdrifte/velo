import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDefined,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import {
  Type as TransformType,
  Transform as TransformValue,
} from 'class-transformer';

export class CreateProductDto {
  @ApiPropertyOptional({
    description:
      'Optional EAN-8 / EAN-12 / EAN-13. Spaces and dashes are stripped before validation.',
    example: '8712345678901',
    pattern: '^(?:[0-9]{8}|[0-9]{12}|[0-9]{13})$',
  })
  @IsOptional()
  @TransformValue(({ value }) =>
    typeof value === 'string' ? value.replace(/\s|-/g, '') : value
  )
  @Matches(/^(?:[0-9]{8}|[0-9]{12}|[0-9]{13})$/, {
    message: 'ean must be 8, 12, or 13 digits',
  })
  ean?: string;

  @ApiProperty({
    description: 'Public name of the product.',
    example: 'Veloci Comet 700c Carbon Road Bike — Size 54',
    maxLength: 1024,
  })
  @IsString()
  @MaxLength(1024)
  name!: string;

  @ApiProperty({
    description: 'Arbitrary JSON object. No enforced schema.',
    type: 'object',
    example: {},
    additionalProperties: true,
  })
  @IsDefined()
  @IsObject()
  @TransformType(() => Object)
  data!: Record<string, unknown>;

  @ApiProperty({
    description:
      'Foreign key to the tax group (pim_tax_groups.id). Determines VAT/IVA for pricing.',
    example: 3,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @TransformType(() => Number)
  taxGroupId!: number;
}
