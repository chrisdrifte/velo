import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { IsLanguage } from '@velo/nest-helpers';

export class CreateAssetDto {
  @ApiProperty({ example: 'en' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ 
    example: '6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7',
    required: false,
    description: 'Group ID to associate the asset with. If not provided, a new UUID will be generated.'
  })
  @IsOptional()
  @IsUUID('4')
  groupId?: string;
}