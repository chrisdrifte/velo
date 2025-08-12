import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import type { SellableType } from '../../common/enums/SellableType';

export class ProductSummaryDto {
  @ApiProperty({ enum: ['product'] })
  type: 'product' = 'product' as const;

  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) ean!: string | null;
}

export class BundleSummaryDto {
  @ApiProperty({ enum: ['bundle'] })
  type: 'bundle' = 'bundle' as const;

  @ApiProperty() name!: string;
  @ApiProperty() itemCount!: number;
}

export class ViewSellableDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ enum: ['product', 'bundle'] }) type!: SellableType;

  @ApiPropertyOptional({ nullable: true }) ref?: string | null;

  @ApiProperty() createdAt!: string;
  @ApiPropertyOptional({ nullable: true }) updatedAt?: string | null;
  @ApiProperty() publishedAt!: string;

  @ApiProperty({
    oneOf: [{ $ref: ProductSummaryDto.name }, { $ref: BundleSummaryDto.name }],
  })
  summary!: ProductSummaryDto | BundleSummaryDto;
}
