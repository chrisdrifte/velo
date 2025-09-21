import { ApiProperty } from '@nestjs/swagger';
import { MenuItemV1 } from '@velo/cms-events';

export class ViewMenuDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  id!: string;

  @ApiProperty({ example: 'Header Menu' })
  name!: string;

  @ApiProperty({ example: 'header-menu' })
  slug!: string;

  @ApiProperty({ example: 'Main navigation menu for the header', required: false })
  description?: string;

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
  data!: MenuItemV1[];

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  updatedAt!: Date;
}