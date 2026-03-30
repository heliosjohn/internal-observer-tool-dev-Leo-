import { IsString, MaxLength, MinLength } from "class-validator";

export class CreatePersonalRequestDto {
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  content!: string;
}
