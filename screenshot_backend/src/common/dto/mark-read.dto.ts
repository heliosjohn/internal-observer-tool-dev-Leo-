import { IsIn } from "class-validator";

export class MarkReadDto {
  @IsIn(["user", "admin"])
  scope!: "user" | "admin";
}
