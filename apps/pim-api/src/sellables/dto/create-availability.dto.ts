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

export class CreateAvailabilityDto {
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
    description: 'Availability type',
    enum: ['not_available', 'in_stock'],
    example: 'in_stock',
  })
  @IsString()
  @IsIn(['not_available', 'in_stock'])
  type!: 'not_available' | 'in_stock';

  @ApiProperty({
    description:
      'Units available. Must be 0 when type = not_available; otherwise ≥ 0',
    example: 5,
    minimum: 0,
    type: 'integer',
  })
  @IsInt()
  @Min(0)
  quantity!: number;

  @ApiProperty({
    description: 'Minimum shipping estimate (days)',
    example: 1,
    minimum: 0,
    type: 'integer',
  })
  @IsInt()
  @Min(0)
  shipping_min!: number;

  @ApiProperty({
    description: 'Maximum shipping estimate (days)',
    example: 3,
    minimum: 0,
    type: 'integer',
  })
  @IsInt()
  @Min(0)
  shipping_max!: number;

  @ApiPropertyOptional({
    description: 'Publication timestamp (ISO 8601)',
    example: '2024-08-01T00:00:00Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsISO8601()
  published_at?: string;
}
