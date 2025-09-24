import { IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InsertMenusDto {
  @ApiProperty({ example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed' })
  @IsString()
  eventId!: string;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  @IsString()
  occurredAt!: string;

  @ApiProperty({ example: 'main-nav' })
  @IsString()
  slug!: string;

  @ApiProperty({ example: 'en' })
  @IsString()
  language!: string;

  @ApiProperty({ example: 'Main Navigation' })
  @IsString()
  name!: string;

  @ApiProperty({ 
    example: [{ id: 'home', label: 'Home', url: '/home' }],
    type: 'array'
  })
  @IsArray()
  items!: unknown[];

  @ApiProperty({ example: 'a1b2c3d4e5f6...' })
  @IsString()
  contentHash!: string;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  @IsString()
  publishedAt!: string;
}