import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ViewProductDto {
  @ApiProperty({
    description: 'Unique product identifier (UUID).',
    example: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
    format: 'uuid',
    readOnly: true,
  })
  id!: string;

  @ApiPropertyOptional({
    description:
      'EAN-8 / EAN-12 / EAN-13. Must be unique if present. `null` means unset.',
    example: '8712345678901',
    nullable: true,
  })
  ean?: string | null;

  @ApiProperty({
    description: 'Display name of the product.',
    example: 'Veloci Comet 700c Carbon Road Bike — Size 54',
  })
  name!: string;

  @ApiProperty({
    description: 'Arbitrary JSON object. No enforced schema.',
    type: 'object',
    example: {},
    additionalProperties: true,
  })
  data!: Record<string, unknown>;

  @ApiProperty({
    description:
      'Foreign key to the tax group (pim_tax_groups.id). Determines VAT/IVA.',
    example: 3,
  })
  taxGroupId!: number;

  @ApiProperty({
    description: 'When the product was created (UTC).',
    example: '2025-08-11T10:15:30.000Z',
    format: 'date-time',
    readOnly: true,
  })
  createdAt!: string;

  @ApiPropertyOptional({
    description: 'When the product was last updated (UTC).',
    example: '2025-08-12T08:00:00.000Z',
    format: 'date-time',
    nullable: true,
    readOnly: true,
  })
  updatedAt?: string | null;

  @ApiProperty({
    description: 'When the product was published (UTC).',
    example: '2025-08-11T10:15:30.000Z',
    format: 'date-time',
    readOnly: true,
  })
  publishedAt!: string;
}
