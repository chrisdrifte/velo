import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class ResponseCreatedDto {
  @IsBoolean()
  success!: true;

  @IsString()
  @IsNotEmpty()
  id!: string;
}

export type ResponseCreated = ResponseCreatedDto;
