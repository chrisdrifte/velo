import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ViewRedirectDto {
  @ApiProperty({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  id!: string;

  @ApiProperty({ example: 'en' })
  language!: string;

  @ApiProperty({ example: '/Old-About' })
  path!: string;

  @ApiPropertyOptional({
    example: 'https://example.com/promo',
    nullable: true,
  })
  url!: string | null;

  @ApiProperty({ example: 302 })
  httpCode!: 301 | 302;
}
