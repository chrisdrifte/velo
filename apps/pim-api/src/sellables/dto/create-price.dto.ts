import {
  IsISO8601,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePriceDto {
  @ApiProperty({
    description: 'Shipping zone code (2–5 uppercase letters)',
    example: 'EU',
    minLength: 2,
    maxLength: 5,
    pattern: '^[A-Z]+$',
  })
  @IsString()
  @Length(2, 5)
  @Matches(/^[A-Z]+$/)
  shipping_zone!: string;

  @ApiProperty({
    description: 'Currency (ISO 4217 uppercase)',
    example: 'EUR',
    minLength: 3,
    maxLength: 3,
    pattern: '^[A-Z]{3}$',
  })
  @IsString()
  @Length(3, 3)
  @Matches(/^[A-Z]+$/)
  currency!: string;

  @ApiProperty({
    description: 'Price type',
    enum: ['rrp', 'sale'],
    example: 'rrp',
  })
  @IsString()
  @IsIn(['rrp', 'sale'])
  price_type!: 'rrp' | 'sale';

  @ApiProperty({
    description: 'Amount in minor units (e.g., cents)',
    example: 12345,
    minimum: 0,
    type: 'integer',
  })
  @IsInt()
  @Min(0)
  price!: number;

  @ApiPropertyOptional({
    description: 'Publication timestamp (ISO 8601)',
    example: '2024-07-01T00:00:00Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsISO8601()
  published_at?: string;
}
