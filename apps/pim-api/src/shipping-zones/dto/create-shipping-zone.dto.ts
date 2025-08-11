import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateShippingZoneDto {
  @ApiProperty({
    description: 'Shipping zone code (2–5 uppercase letters). Primary key.',
    example: 'ES',
    minLength: 2,
    maxLength: 5,
    pattern: '^[A-Z]{2,5}$',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value
  )
  @IsString()
  @MinLength(2)
  @MaxLength(5)
  @Matches(/^[A-Z]+$/)
  shipping_zone!: string;

  @ApiProperty({
    description: 'Display name of the zone.',
    example: 'Spain',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  name!: string;
}
