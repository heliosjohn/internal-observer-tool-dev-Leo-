import { IsIn } from "class-validator";

export class DecideTransactionRequestDto {
  @IsIn(["approve", "reject"])
  decision!: "approve" | "reject";
}
