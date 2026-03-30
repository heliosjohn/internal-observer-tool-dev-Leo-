import { Injectable } from "@nestjs/common";
import { Server } from "socket.io";

/**
 * Holds the Socket.IO server so domain services can emit without tight coupling.
 * For horizontal scaling, replace with a Redis adapter + shared pub/sub (see gateway).
 */
@Injectable()
export class RealtimeBridgeService {
  private server: Server | null = null;

  setServer(server: Server) {
    this.server = server;
  }

  getServer(): Server | null {
    return this.server;
  }

  emitToAdmin(event: string, payload: unknown) {
    this.server?.to("admin").emit(event, payload);
  }

  emitToUser(userId: number, event: string, payload: unknown) {
    this.server?.to(`user:${userId}`).emit(event, payload);
  }

  emitToAll(event: string, payload: unknown) {
    this.server?.emit(event, payload);
  }
}
