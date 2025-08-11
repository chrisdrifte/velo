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

export class CreateAvailabilityDto {
  @IsString()
  @Length(2, 5)
  @Matches(/^[A-Z]+$/)
  shipping_zone!: string;

  @IsString()
  @IsIn(['not_available', 'in_stock'])
  type!: 'not_available' | 'in_stock';

  @IsInt()
  @Min(0)
  quantity!: number;

  @IsInt()
  @Min(0)
  shipping_min!: number;

  @IsInt()
  @Min(0)
  shipping_max!: number;

  @IsOptional()
  @IsISO8601()
  published_at?: string;
}
