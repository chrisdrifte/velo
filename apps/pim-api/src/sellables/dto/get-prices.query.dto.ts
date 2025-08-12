import { IsBooleanString, IsIn, IsOptional, Matches } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';
import type { PriceType } from '../../common/enums/PriceType';

export class GetPricesQueryDto {
  @ApiPropertyOptional({ description: 'Filter by zone', example: 'ES' })
  @IsOptional()
  @Matches(/^[A-Z]{2,5}$/)
  shipping_zone?: string;

  @ApiPropertyOptional({ description: 'Filter by currency', example: 'EUR' })
  @IsOptional()
  @Matches(/^[A-Z]{3}$/)
  currency?: string;

  @ApiPropertyOptional({ enum: ['rrp', 'sale'] })
  @IsOptional()
  @IsIn(['rrp', 'sale'])
  price_type?: PriceType;

  @ApiPropertyOptional({
    description: 'Only return the latest row',
    default: 'true',
  })
  @IsOptional()
  @IsBooleanString()
  latest?: 'true' | 'false' = 'true';
}
