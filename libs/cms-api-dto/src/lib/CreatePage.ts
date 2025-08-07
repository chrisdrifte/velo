import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePageDto {
  @IsString()
  @IsNotEmpty()
  path!: string;
}

export type CreatePage = CreatePageDto;
