import { IsJSON, IsNotEmpty, IsString } from 'class-validator';

export class CreatePageDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsJSON()
  @IsNotEmpty()
  data!: object;
}

export type CreatePage = CreatePageDto;
