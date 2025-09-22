import { ApiProperty } from '@nestjs/swagger';

export class InsertMenuDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  eventId!: string;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  occurredAt!: string;

  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  id!: string;

  @ApiProperty({ example: 'header-menu' })
  slug!: string;

  @ApiProperty({ example: 'Header Menu' })
  name!: string;

  @ApiProperty({ example: 'en' })
  language!: string;

  @ApiProperty({
    example: [
      {
        id: 'home',
        label: 'Home',
        url: '/',
      },
      {
        id: 'products',
        label: 'Products',
        url: '/products',
        children: [
          {
            id: 'bikes',
            label: 'Bikes',
            url: '/products/bikes',
          },
        ],
      },
    ],
  })
  items!: unknown[];

  @ApiProperty({ example: 'a1b2c3d4e5f6...' })
  contentHash!: string;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  publishedAt!: string;
}