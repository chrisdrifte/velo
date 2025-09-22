import { ApiProperty } from '@nestjs/swagger';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

export class ViewMenuDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  id!: string;

  @ApiProperty({ example: 'Header Menu' })
  name!: string;

  @ApiProperty({ example: 'header-menu' })
  slug!: string;

  @ApiProperty({ example: 'en' })
  language!: string;

  @ApiProperty({
    example: [
      {
        id: 'home',
        label: 'Home',
        url: '/',
        children: [],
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
  data!: MenuItem[];

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  updatedAt!: Date;
}