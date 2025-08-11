import { ApiProperty } from '@nestjs/swagger';
import type { SellableType } from '../../common/enums/SellableType';

export class SellableSummaryDto {
  @ApiProperty({ example: 'Veloci Comet 700c Carbon Road Bike — Size 54' })
  name!: string;

  @ApiProperty({ example: '8712345678901', required: false, nullable: true })
  ean?: string | null;
}

export class ViewSellableSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: ['product', 'bundle'] })
  type!: SellableType;

  @ApiProperty({ required: false, nullable: true })
  ref?: string | null;

  @ApiProperty({ type: SellableSummaryDto })
  summary!: SellableSummaryDto;
}
