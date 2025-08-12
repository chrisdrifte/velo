import { ApiProperty } from '@nestjs/swagger';
import { GroupType } from '../../common/enums/GroupType';

export class ViewProductGroupDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: GroupType })
  type!: GroupType;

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
