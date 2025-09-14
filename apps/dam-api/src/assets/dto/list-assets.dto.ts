import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class ListAssetsDto {
  @ApiProperty({ example: 1, required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ example: 50, required: false, default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 50;

  @ApiProperty({ 
    example: '6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7',
    required: false,
    description: 'Filter by group ID'
  })
  @IsOptional()
  @IsUUID('4')
  groupId?: string;

  @ApiProperty({ example: 'en', required: false, description: 'Filter by language' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({ 
    example: 'banner',
    required: false,
    description: 'Search by name slug or original name'
  })
  @IsOptional()
  @IsString()
  q?: string;
}