import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { IsLanguage, IsPathWithLeadingSlash } from '@velo/nest-helpers';

export class CreateRedirectDto {
  @ApiProperty({ example: 'en-GB' })
  @IsString()
  @IsLanguage()
  language!: string;

  @ApiProperty({ example: '/Old-About' })
  @IsString()
  @IsPathWithLeadingSlash()
  path!: string;

  @ApiProperty({ example: 'https://velobikes.example/promo?utm=1' })
  @IsString()
  url!: string;

  @ApiPropertyOptional({ example: 301, default: 302 })
  @IsOptional()
  @IsInt()
  @Min(301)
  @Max(302)
  httpCode?: number;
}
