import { ApiProperty } from '@nestjs/swagger';

export class ViewTaxGroupDto {
  @ApiProperty({
    description: 'Tax group identifier (SERIAL).',
    example: 4,
    format: 'int32',
  })
  id!: number;

  @ApiProperty({
    description: 'Shipping zone code (FK → pim_shipping_zones).',
    example: 'US',
  })
  shipping_zone!: string;

  @ApiProperty({
    description: 'Display name of the tax group.',
    example: 'US Standard 7.25%',
  })
  name!: string;

  @ApiProperty({
    description:
      'Tax rate as a fraction (0–1) with up to 4 decimal places (NUMERIC(6,4)).',
    example: 0.0725,
  })
  rate!: number;
}
