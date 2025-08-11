import { ApiProperty } from '@nestjs/swagger';
import { PimProductType } from '../../common/enums/PimProductType';

export class ViewProductGroupDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: PimProductType })
  type!: PimProductType;

  @ApiProperty()
  name!: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  data!: Record<string, unknown>;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  updatedAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time' })
  publishedAt!: Date;
}
