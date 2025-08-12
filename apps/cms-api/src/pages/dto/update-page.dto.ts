import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];
type JsonObject = { [k: string]: JsonValue };

export class UpdatePageDto {
  @ApiPropertyOptional({ example: 'Bike Fit — FAQ' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    example: {
      content: [
        {
          type: 'HeadingBlock',
          props: { children: 'Welcome to Velo Bikes', id: 'hero' },
        },
      ],
      root: {},
    },
  })
  @IsOptional()
  @IsObject()
  data?: JsonObject;
}
