import { Module } from "@nestjs/common";
import { TransactionRequestsService } from "./transaction-requests.service";
import { TransactionRequestsController } from "./transaction-requests.controller";
import { RealtimeModule } from "../../infrastructure/realtime/realtime.module";

@Module({
  imports: [RealtimeModule],
  controllers: [TransactionRequestsController],
  providers: [TransactionRequestsService],
  exports: [TransactionRequestsService],
})
export class TransactionRequestsModule {}
