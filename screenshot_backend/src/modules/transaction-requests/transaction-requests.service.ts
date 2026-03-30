import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { AmountCryptoService } from "../../infrastructure/crypto/amount-crypto.service";
import { RealtimeBridgeService } from "../../infrastructure/realtime/realtime-bridge.service";
import {
  REQUEST_APPROVED,
  REQUEST_PENDING,
  REQUEST_REJECTED,
  statusLabel,
} from "../../common/constants/request-status";
import { UserRole, TransactionType, CryptoNetwork } from "@prisma/client";

@Injectable()
export class TransactionRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: AmountCryptoService,
    private readonly realtime: RealtimeBridgeService,
  ) {}

  private emit(action: string, id: number, userId: number) {
    const payload = { resource: "transaction_request", action, id, userId };
    this.realtime.emitToAdmin("realtime", payload);
    this.realtime.emitToUser(userId, "realtime", payload);
  }

  private serialize(row: {
    id: number;
    userId: number;
    type: TransactionType;
    amountEncrypted: string;
    method: CryptoNetwork;
    address: string;
    description: string | null;
    status: number;
    isUserViewed: boolean;
    isAdminViewed: boolean;
    createdAt: Date;
    updatedAt: Date;
    user: { id: number; username: string; fullname: string | null };
  }) {
    let amountUsd = "";
    try {
      amountUsd = this.crypto.decryptToDecimal(row.amountEncrypted);
    } catch {
      amountUsd = "";
    }
    return {
      id: row.id,
      userId: row.userId,
      username: row.user.username,
      fullname: row.user.fullname,
      type: row.type,
      amountUsd,
      method: row.method,
      address: row.address,
      description: row.description,
      status: row.status,
      statusLabel: statusLabel(row.status),
      isUserViewed: row.isUserViewed,
      isAdminViewed: row.isAdminViewed,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async create(
    userId: number,
    dto: {
      type: TransactionType;
      amount: string;
      method: CryptoNetwork;
      address: string;
      description?: string;
    },
  ) {
    const enc = this.crypto.encryptDecimal(dto.amount);
    const row = await this.prisma.transactionRequest.create({
      data: {
        userId,
        type: dto.type,
        amountEncrypted: enc,
        method: dto.method,
        address: dto.address.trim(),
        description: dto.description?.trim() || null,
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
        ? {
            OR: [
              { description: { contains: opts.search.trim() } },
              { address: { contains: opts.search.trim() } },
            ],
          }
        : {}),
      ...(typeof opts.status === "number" && !Number.isNaN(opts.status)
        ? { status: opts.status }
        : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.transactionRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: page * pageSize,
        take: pageSize,
        include: {
          user: { select: { id: true, username: true, fullname: true } },
        },
      }),
      this.prisma.transactionRequest.count({ where }),
    ]);
    return {
      items: rows.map((r) => this.serialize(r)),
      total,
    };
  }

  async listForAdmin(
    search?: string,
    userFilter?: string,
    typeFilter?: TransactionType,
    statusFilter?: number,
    page = 0,
    pageSize = 10,
  ) {
    const p = Math.max(0, page);
    const ps = Math.min(100, Math.max(1, pageSize));
    const where = {
      ...(typeFilter ? { type: typeFilter } : {}),
      ...(typeof statusFilter === "number" ? { status: statusFilter } : {}),
      ...(userFilter?.trim()
        ? {
            user: {
              OR: [
                { username: { contains: userFilter.trim() } },
                { fullname: { contains: userFilter.trim() } },
              ],
            },
          }
        : {}),
      ...(search?.trim()
        ? {
            OR: [
              { description: { contains: search.trim() } },
              { address: { contains: search.trim() } },
              { user: { username: { contains: search.trim() } } },
              { user: { fullname: { contains: search.trim() } } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.transactionRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: p * ps,
        take: ps,
        include: {
          user: { select: { id: true, username: true, fullname: true } },
        },
      }),
      this.prisma.transactionRequest.count({ where }),
    ]);
    return {
      items: rows.map((r) => this.serialize(r)),
      total,
    };
  }

  async findOne(id: number) {
    const row = await this.prisma.transactionRequest.findUnique({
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
    const row = await this.prisma.transactionRequest.findUnique({
      where: { id },
    });
    if (!row) throw new NotFoundException();
    if (as === "admin") {
      if (role !== UserRole.ADMIN) throw new ForbiddenException();
      await this.prisma.transactionRequest.update({
        where: { id },
        data: { isAdminViewed: true },
      });
    } else {
      if (row.userId !== userId) throw new ForbiddenException();
      await this.prisma.transactionRequest.update({
        where: { id },
        data: { isUserViewed: true },
      });
    }
    this.emit("read", id, row.userId);
    return { ok: true };
  }

  async decide(id: number, decision: "approve" | "reject") {
    const row = await this.prisma.transactionRequest.findUnique({
      where: { id },
    });
    if (!row) throw new NotFoundException();
    if (row.status !== REQUEST_PENDING) {
      throw new ForbiddenException("Not pending");
    }
    if (decision === "reject") {
      const updated = await this.prisma.transactionRequest.update({
        where: { id },
        data: {
          status: REQUEST_REJECTED,
          isUserViewed: false,
        },
        include: {
          user: { select: { id: true, username: true, fullname: true } },
        },
      });
      this.emit("decided", id, row.userId);
      return this.serialize(updated);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.transactionRequest.update({
        where: { id },
        data: {
          status: REQUEST_APPROVED,
          isUserViewed: false,
        },
      });
      await tx.ledgerTransaction.create({
        data: {
          userId: row.userId,
          requestId: row.id,
          type: row.type,
          amountEncrypted: row.amountEncrypted,
          method: row.method,
          address: row.address,
          description: row.description,
        },
      });
    });
    const updated = await this.prisma.transactionRequest.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true, fullname: true } },
      },
    });
    if (!updated) throw new NotFoundException();
    this.emit("decided", id, row.userId);
    return this.serialize(updated);
  }

  async cancel(id: number, userId: number, role: UserRole) {
    const row = await this.prisma.transactionRequest.findUnique({
      where: { id },
    });
    if (!row) throw new NotFoundException();
    if (row.status !== REQUEST_PENDING) {
      throw new ForbiddenException("Only pending can be cancelled");
    }
    if (role !== UserRole.ADMIN && row.userId !== userId) {
      throw new ForbiddenException();
    }
    await this.prisma.transactionRequest.delete({ where: { id } });
    this.emit("deleted", id, row.userId);
    return { ok: true };
  }
}
