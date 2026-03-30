import { Global, Module } from "@nestjs/common";
import { AmountCryptoService } from "./amount-crypto.service";

@Global()
@Module({
  providers: [AmountCryptoService],
  exports: [AmountCryptoService],
})
export class CryptoModule {}
