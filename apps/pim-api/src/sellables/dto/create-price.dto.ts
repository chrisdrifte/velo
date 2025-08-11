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

export class CreatePriceDto {
  @IsString()
  @Length(2, 5)
  @Matches(/^[A-Z]+$/)
  shipping_zone!: string;

  @IsString()
  @Length(3, 3)
  @Matches(/^[A-Z]+$/)
  currency!: string;

  @IsString()
  @IsIn(['rrp', 'sale'])
  price_type!: 'rrp' | 'sale';

  @IsInt()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsISO8601()
  published_at?: string;
}
