import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { RealtimeBridgeService } from "../../infrastructure/realtime/realtime-bridge.service";
import {
  REQUEST_APPROVED,
  REQUEST_PENDING,
  REQUEST_REJECTED,
  statusLabel,
} from "../../common/constants/request-status";
import { UserRole } from "@prisma/client";

@Injectable()
export class PersonalRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeBridgeService,
  ) {}

  private emit(action: string, id: number, userId: number) {
    const payload = { resource: "personal_request", action, id, userId };
    this.realtime.emitToAdmin("realtime", payload);
    this.realtime.emitToUser(userId, "realtime", payload);
  }

  async create(userId: number, content: string) {
    const row = await this.prisma.personalRequest.create({
      data: {
        userId,
        content: content.trim(),
        status: REQUEST_PENDING,
        isUserViewed: true,
        isAdminViewed: false,
      },
      include: {
        user: { select: { id: true, username: true, fullname: true } },
      },
    });
    this.emit("created", row.id, userId);
    return this.serialize(row);
  }

  async listForUser(
    userId: number,
    opts: {
      search?: string;
      status?: number;
      page: number;
      pageSize: number;
    },
  ) {
    const page = Math.max(0, opts.page);
    const pageSize = Math.min(100, Math.max(1, opts.pageSize));
    const where = {
      userId,
      ...(opts.search?.trim()
        ? { content: { contains: opts.search.trim() } }
        : {}),
      ...(typeof opts.status === "number" && !Number.isNaN(opts.status)
        ? { status: opts.status }
        : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.personalRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: page * pageSize,
        take: pageSize,
        include: {
          user: { select: { id: true, username: true, fullname: true } },
        },
      }),
      this.prisma.personalRequest.count({ where }),
    ]);
    return {
      items: rows.map((r) => this.serialize(r)),
      total,
    };
  }

  async listForAdmin(
    search?: string,
    statusFilter?: number,
    page = 0,
    pageSize = 10,
  ) {
    const p = Math.max(0, page);
    const ps = Math.min(100, Math.max(1, pageSize));
    const where = {
      ...(typeof statusFilter === "number" ? { status: statusFilter } : {}),
      ...(search?.trim()
        ? {
            OR: [
              { content: { contains: search.trim() } },
              { user: { username: { contains: search.trim() } } },
              { user: { fullname: { contains: search.trim() } } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.personalRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: p * ps,
        take: ps,
        include: {
          user: { select: { id: true, username: true, fullname: true } },
        },
      }),
      this.prisma.personalRequest.count({ where }),
    ]);
    return {
      items: rows.map((r) => this.serialize(r)),
      total,
    };
  }

  async findOne(id: number) {
    const row = await this.prisma.personalRequest.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true, fullname: true } },
      },
    });
    if (!row) throw new NotFoundException();
    return this.serialize(row);
  }

  async markReadScoped(
    id: number,
    userId: number,
    role: UserRole,
    as: "user" | "admin",
  ) {
    const row = await this.prisma.personalRequest.findUnique({ where: { id } });
    if (!row) throw new NotFoundException();
    if (as === "admin") {
      if (role !== UserRole.ADMIN) throw new ForbiddenException();
      await this.prisma.personalRequest.update({
        where: { id },
        data: { isAdminViewed: true },
      });
    } else {
      if (row.userId !== userId) throw new ForbiddenException();
      await this.prisma.personalRequest.update({
        where: { id },
        data: { isUserViewed: true },
      });
    }
    this.emit("read", id, row.userId);
    return { ok: true };
  }

  async decide(id: number, decision: "approve" | "reject") {
    const row = await this.prisma.personalRequest.findUnique({ where: { id } });
    if (!row) throw new NotFoundException();
    if (row.status !== REQUEST_PENDING) {
      throw new ForbiddenException("Not pending");
    }
    const status = decision === "approve" ? REQUEST_APPROVED : REQUEST_REJECTED;
    const updated = await this.prisma.personalRequest.update({
      where: { id },
      data: {
        status,
        isUserViewed: false,
      },
      include: {
        user: { select: { id: true, username: true, fullname: true } },
      },
    });
    this.emit("decided", id, row.userId);
    return this.serialize(updated);
  }

  async cancel(id: number, userId: number, role: UserRole) {
    const row = await this.prisma.personalRequest.findUnique({ where: { id } });
    if (!row) throw new NotFoundException();
    if (row.status !== REQUEST_PENDING) {
      throw new ForbiddenException("Only pending can be cancelled");
    }
    if (role !== UserRole.ADMIN && row.userId !== userId) {
      throw new ForbiddenException();
    }
    await this.prisma.personalRequest.delete({ where: { id } });
    this.emit("deleted", id, row.userId);
    return { ok: true };
  }

  private serialize(row: {
    id: number;
    userId: number;
    content: string;
    status: number;
    isUserViewed: boolean;
    isAdminViewed: boolean;
    createdAt: Date;
    updatedAt: Date;
    user: { id: number; username: string; fullname: string | null };
  }) {
    return {
      id: row.id,
      userId: row.userId,
      username: row.user.username,
      fullname: row.user.fullname,
      content: row.content,
      status: row.status,
      statusLabel: statusLabel(row.status),
      isUserViewed: row.isUserViewed,
      isAdminViewed: row.isAdminViewed,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
