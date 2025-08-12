import { ApiProperty } from '@nestjs/swagger';

export class ViewShippingZoneDto {
  @ApiProperty({
    description: 'Zone code (primary key).',
    example: 'ES',
    readOnly: true,
  })
  shipping_zone!: string;

  @ApiProperty({
    description: 'Display name.',
    example: 'Spain',
    readOnly: true,
  })
  name!: string;
}
