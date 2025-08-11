import { IsOptional, IsString, MaxLength } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateShippingZoneDto {
  @ApiPropertyOptional({
    description: 'New display name.',
    example: 'España',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}
