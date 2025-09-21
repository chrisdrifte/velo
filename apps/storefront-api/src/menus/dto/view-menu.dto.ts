import { ApiProperty } from '@nestjs/swagger';
import { MenuItemV1 } from '@velo/cms-events';

export class ViewMenuDto {
  @ApiProperty({ example: 'header-menu' })
  slug!: string;

  @ApiProperty({ example: 'Header Menu' })
  name!: string;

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
  items!: MenuItemV1[];

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  publishedAt!: string;

  @ApiProperty({ example: 'a1b2c3d4e5f6...' })
  contentHash!: string;
}