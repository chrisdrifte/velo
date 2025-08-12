import { ApiProperty } from '@nestjs/swagger';

export class ViewPageRouteDto {
  @ApiProperty({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  id!: string;

  @ApiProperty({ example: 'es-ES' })
  language!: string;

  @ApiProperty({ example: '/Sobre' })
  path!: string;

  @ApiProperty({ example: '11111111-1111-4111-8111-111111111111' })
  pageId!: string;

  @ApiProperty({ example: true })
  isCanonical!: boolean;
}
