import { IsIn } from "class-validator";

export class DecidePersonalRequestDto {
  @IsIn(["approve", "reject"])
  decision!: "approve" | "reject";
}
