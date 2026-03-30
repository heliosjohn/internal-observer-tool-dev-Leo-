import { Module } from "@nestjs/common";
import { PersonalRequestsService } from "./personal-requests.service";
import { PersonalRequestsController } from "./personal-requests.controller";
import { RealtimeModule } from "../../infrastructure/realtime/realtime.module";

@Module({
  imports: [RealtimeModule],
  controllers: [PersonalRequestsController],
  providers: [PersonalRequestsService],
  exports: [PersonalRequestsService],
})
export class PersonalRequestsModule {}
