import { ApiProperty } from '@nestjs/swagger';

export class AssetDto {
  @ApiProperty({ example: '0f9f2b3c-2b36-4a27-8a09-8fcb1b2b2d03' })
  id!: string;

  @ApiProperty({ example: '6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7' })
  groupId!: string;

  @ApiProperty({ example: 'Summer Banner.png' })
  originalName!: string;

  @ApiProperty({ example: 'summer-banner' })
  nameSlug!: string;

  @ApiProperty({ example: 'en' })
  language!: string;

  @ApiProperty({ example: 'image/png' })
  format!: string;

  @ApiProperty({ example: 'png' })
  extension!: string;

  @ApiProperty({ example: 1845321 })
  sizeBytes!: number;

  @ApiProperty({ 
    example: {
      original: 'http://dam.velo.localhost/6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7/0f9f2b3c-2b36-4a27-8a09-8fcb1b2b2d03/summer-banner_original.png'
    }
  })
  urls!: {
    original: string;
  };

  @ApiProperty({ example: '2025-09-10T12:34:56.000Z' })
  createdAt!: string;
}