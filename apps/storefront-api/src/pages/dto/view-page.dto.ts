import { ApiProperty } from '@nestjs/swagger';

export class ViewPageDto {
  @ApiProperty({ example: 'en-GB' })
  language!: string;

  @ApiProperty({ example: '/About' })
  path!: string;

  @ApiProperty({ example: 'About Us' })
  name!: string;

  @ApiProperty({
    example: {
      content: [
        { type: 'HeadingBlock', props: { children: 'Hello', id: 'h1' } },
      ],
      root: {},
    },
  })
  data!: Record<string, unknown>;

  @ApiProperty({ example: true })
  isCanonical!: boolean;

  @ApiProperty({ example: 'a21f...<64 hex>...' })
  contentHash!: string;

  @ApiProperty({ example: '2025-08-12T16:45:00Z' })
  publishedAt!: string;
}
