import { ApiProperty } from '@nestjs/swagger';

export class ViewMenuSummaryDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  id!: string;

  @ApiProperty({ example: 'Header Menu' })
  name!: string;

  @ApiProperty({ example: 'header-menu' })
  slug!: string;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  updatedAt!: Date;
}