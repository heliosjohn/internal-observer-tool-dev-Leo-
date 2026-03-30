import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { RealtimeGateway } from "./realtime.gateway";
import { RealtimeBridgeService } from "./realtime-bridge.service";

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || "yourSecretKey",
      signOptions: {
        expiresIn: parseInt(process.env.JWT_EXPIRES_SEC || "", 10) || 604800,
      },
    }),
  ],
  providers: [RealtimeGateway, RealtimeBridgeService],
  exports: [RealtimeBridgeService],
})
export class RealtimeModule {}
