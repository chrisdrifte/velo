import { ApiProperty } from '@nestjs/swagger';

export class SitemapItemDto {
  @ApiProperty({ example: '/About' })
  path!: string;

  @ApiProperty({ example: 'About Us' })
  name!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  publishedAt!: string;
}
