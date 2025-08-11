import { IsBooleanString, IsOptional, Matches } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetAvailabilityQueryDto {
  @ApiPropertyOptional({ description: 'Filter by zone', example: 'ES' })
  @IsOptional()
  @Matches(/^[A-Z]{2,5}$/)
  shipping_zone?: string;

  @ApiPropertyOptional({
    description: 'Only return the latest row',
    default: 'true',
  })
  @IsOptional()
  @IsBooleanString()
  latest?: 'true' | 'false' = 'true';
}
