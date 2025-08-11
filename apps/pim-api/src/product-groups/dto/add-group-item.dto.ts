import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AddGroupItemDto {
  @ApiProperty({
    description: 'Product ID (UUID v4) to add into the group.',
    example: '11111111-1111-4111-8111-111111111111',
    format: 'uuid',
  })
  @IsUUID('4')
  productId!: string;
}
