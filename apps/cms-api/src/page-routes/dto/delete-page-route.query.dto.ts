import { IsString, Matches } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

const ABS_OR_RELATIVE_URL = /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i;

export class DeletePageRouteQueryDto {
  @ApiProperty({
    description:
      'Absolute http(s) URL or root-relative path to permanently redirect to',
    oneOf: [
      {
        type: 'string',
        format: 'uri',
        example: 'https://example.com/about',
      },
      { type: 'string', pattern: '^/(?!/).*', example: '/about' },
    ],
  })
  @IsString()
  @Matches(ABS_OR_RELATIVE_URL, {
    message:
      'url must be an absolute http(s) URL or a root-relative path starting with /',
  })
  url!: string;
}
