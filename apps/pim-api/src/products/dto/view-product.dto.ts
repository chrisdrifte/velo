import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ProductType } from '../product-type.enum';

export class ViewProductDto {
  @ApiProperty({
    example: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
    description: 'Unique product identifier (UUID)',
    format: 'uuid',
  })
  id!: string;

  @ApiProperty({
    enum: ProductType,
    enumName: 'ProductType',
    example: ProductType.Product,
    description: `Type of the product:
    - Product: Basic product
    - Variant: Variant of a basic product`,
  })
  type!: ProductType;

  @ApiPropertyOptional({
    example: '1234567890123',
    description: 'EAN (European Article Number), must be unique if present',
  })
  ean?: string | null;

  @ApiProperty({
    example: 'Untitled',
    description: 'Display name of the product',
  })
  name!: string;

  @ApiProperty({
    example: {},
  })
  data!: object;

  @ApiPropertyOptional({
    example: 'e0a5a73f-2a5e-4c8f-bdcb-079d8b7f5c3a',
    description: 'UUID of the parent product (if variant)',
    format: 'uuid',
  })
  parentProductId?: string | null;

  @ApiProperty({
    example: '2025-08-11T10:15:30.000Z',
    description: 'Date/time when the product was created (UTC)',
    format: 'date-time',
  })
  createdAt!: string;

  @ApiPropertyOptional({
    example: '2025-08-12T08:00:00.000Z',
    description: 'Date/time when the product was last updated (UTC)',
    format: 'date-time',
  })
  updatedAt?: string | null;

  @ApiProperty({
    example: '2025-08-11T10:15:30.000Z',
    description: 'Date/time when the product was published (UTC)',
    format: 'date-time',
  })
  publishedAt!: string;
}
