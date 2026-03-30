import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { Server, Socket } from "socket.io";
import { JwtService } from "@nestjs/jwt";
import { RealtimeBridgeService } from "./realtime-bridge.service";

/**
 * Uses the default in-memory adapter. For multiple server instances, plug in
 * `@socket.io/redis-adapter` (or similar) and share state via Redis.
 */
@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
  transports: ["websocket", "polling"],
})
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwt: JwtService,
    private readonly realtimeBridge: RealtimeBridgeService,
  ) {}

  afterInit() {
    this.realtimeBridge.setServer(this.server);
    this.logger.log("WebSocket gateway initialized");
  }

  async handleConnection(client: Socket) {
    const token =
      (client.handshake.auth?.token as string) ||
      (client.handshake.query?.token as string);
    if (!token || typeof token !== "string") {
      client.disconnect(true);
      return;
    }
    try {
      const payload = this.jwt.verify<{ sub: number; role: string }>(token);
      const userId = Number(payload.sub);
      if (!Number.isFinite(userId)) {
        client.disconnect(true);
        return;
      }
      client.data.userId = userId;
      client.data.role = payload.role;
      await client.join(`user:${userId}`);
      if (payload.role === "ADMIN") {
        await client.join("admin");
      }
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected ${client.id}`);
  }
}
