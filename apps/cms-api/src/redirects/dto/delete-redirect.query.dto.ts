import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class DeleteRedirectQueryDto {
  @ApiProperty({
    description: 'Target page ID (UUID v4) that the route will point to',
    example: '11111111-1111-4111-8111-111111111111',
    format: 'uuid',
  })
  @IsUUID('4', { message: 'pageId must be a valid UUID v4' })
  pageId!: string;
}
