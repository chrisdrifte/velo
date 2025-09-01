import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { IsLanguage, IsPathWithLeadingSlash } from '@velo/nest-helpers';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRedirectDto {
  @ApiPropertyOptional({ example: 'en-GB' })
  @IsOptional()
  @IsString()
  @IsLanguage()
  language?: string;

  @ApiPropertyOptional({ example: '/Old-About' })
  @IsOptional()
  @IsString()
  @IsPathWithLeadingSlash()
  path?: string;

  @ApiPropertyOptional({ example: 'https://velobikes.example/promo?utm=1' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ example: 302 })
  @IsOptional()
  @IsInt()
  @Min(301)
  @Max(302)
  httpCode?: number;
}
