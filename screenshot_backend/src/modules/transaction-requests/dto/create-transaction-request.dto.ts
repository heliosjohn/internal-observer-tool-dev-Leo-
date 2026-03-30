import {
  IsEnum,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
  Matches,
} from "class-validator";
import { CryptoNetwork, TransactionType } from "@prisma/client";

export class CreateTransactionRequestDto {
  @IsEnum(TransactionType)
  type!: TransactionType;

  @IsNumberString()
  @Matches(/^\d+(\.\d{1,2})?$/, {
    message: "amount must be a valid USD decimal (max 2 decimal places)",
  })
  amount!: string;

  @IsEnum(CryptoNetwork)
  method!: CryptoNetwork;

  @IsString()
  @MaxLength(512)
  address!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}
