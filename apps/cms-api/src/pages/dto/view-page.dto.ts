import { ApiProperty } from '@nestjs/swagger';

export class ViewPageDto {
  @ApiProperty({ example: 'Untitled' })
  name!: string;

  @ApiProperty({
    example: {
      content: [
        {
          props: { children: 'Hello, world', id: 'id' },
          type: 'HeadingBlock',
        },
      ],
      root: {},
    },
  })
  data!: object;
}
