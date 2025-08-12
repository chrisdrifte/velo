import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ViewRedirectDto {
  @ApiProperty({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  id!: string;

  @ApiProperty({ example: 'en-GB' })
  language!: string;

  @ApiProperty({ example: '/Old-About' })
  path!: string;

  @ApiPropertyOptional({
    example: 'https://velobikes.example/promo',
    nullable: true,
  })
  url!: string | null;

  @ApiProperty({ example: 302 })
  httpCode!: 301 | 302;
}
