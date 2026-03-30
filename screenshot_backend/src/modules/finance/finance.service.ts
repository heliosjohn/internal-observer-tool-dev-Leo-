import { ForbiddenException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { AmountCryptoService } from "../../infrastructure/crypto/amount-crypto.service";
import { TransactionType, UserRole } from "@prisma/client";

export type FinancePeriod = "month" | "year" | "custom_month";

@Injectable()
export class FinanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: AmountCryptoService,
  ) {}

  private decryptAmount(enc: string): number {
    const s = this.crypto.decryptToDecimal(enc);
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  }

  private rangeForFilter(
    period: FinancePeriod,
    year?: number,
    month?: number,
  ): { start: Date; end: Date } {
    const now = new Date();
    if (period === "month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      const end = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
        999,
      );
      return { start, end };
    }
    if (period === "year") {
      const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { start, end };
    }
    const y = year ?? now.getFullYear();
    const m = month ?? now.getMonth() + 1;
    const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
    const end = new Date(y, m, 0, 23, 59, 59, 999);
    return { start, end };
  }

  async listRows(
    role: UserRole,
    userId: number,
    opts: {
      period: FinancePeriod;
      year?: number;
      month?: number;
      filterUserId?: number;
      typeFilter?: TransactionType;
    },
  ) {
    if (role !== UserRole.ADMIN && opts.filterUserId != null) {
      throw new ForbiddenException();
    }
    const { start, end } = this.rangeForFilter(
      opts.period,
      opts.year,
      opts.month,
    );
    const targetUserId =
      role === UserRole.ADMIN && opts.filterUserId != null
        ? opts.filterUserId
        : userId;
    const where =
      role === UserRole.ADMIN && opts.filterUserId == null
        ? {
            createdAt: { gte: start, lte: end },
            ...(opts.typeFilter ? { type: opts.typeFilter } : {}),
          }
        : {
            userId: targetUserId,
            createdAt: { gte: start, lte: end },
            ...(opts.typeFilter ? { type: opts.typeFilter } : {}),
          };

    const rows = await this.prisma.ledgerTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, username: true, fullname: true } },
      },
    });

    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      username: r.user.username,
      fullname: r.user.fullname,
      requestId: r.requestId,
      type: r.type,
      amountUsd: this.decryptAmount(r.amountEncrypted).toFixed(2),
      method: r.method,
      address: r.address,
      description: r.description,
      approvedAt: r.approvedAt.toISOString(),
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async listRowsPaginated(
    role: UserRole,
    userId: number,
    opts: {
      period: FinancePeriod;
      year?: number;
      month?: number;
      filterUserId?: number;
      typeFilter?: TransactionType;
    },
    page: number,
    pageSize: number,
  ) {
    if (role !== UserRole.ADMIN && opts.filterUserId != null) {
      throw new ForbiddenException();
    }

    const { start, end } = this.rangeForFilter(
      opts.period,
      opts.year,
      opts.month,
    );

    const targetUserId =
      role === UserRole.ADMIN && opts.filterUserId != null
        ? opts.filterUserId
        : userId;

    const where =
      role === UserRole.ADMIN && opts.filterUserId == null
        ? {
            createdAt: { gte: start, lte: end },
            ...(opts.typeFilter ? { type: opts.typeFilter } : {}),
          }
        : {
            userId: targetUserId,
            createdAt: { gte: start, lte: end },
            ...(opts.typeFilter ? { type: opts.typeFilter } : {}),
          };

    const [rows, total] = await Promise.all([
      this.prisma.ledgerTransaction.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: page * pageSize,
        take: pageSize,
        include: {
          user: { select: { id: true, username: true, fullname: true } },
        },
      }),
      this.prisma.ledgerTransaction.count({ where }),
    ]);

    return {
      items: rows.map((r) => ({
        id: r.id,
        userId: r.userId,
        username: r.user.username,
        fullname: r.user.fullname,
        requestId: r.requestId,
        type: r.type,
        amountUsd: this.decryptAmount(r.amountEncrypted).toFixed(2),
        method: r.method,
        address: r.address,
        description: r.description,
        approvedAt: r.approvedAt.toISOString(),
        createdAt: r.createdAt.toISOString(),
      })),
      total,
    };
  }

  async chartSeries(
    role: UserRole,
    userId: number,
    opts: {
      period: FinancePeriod;
      year?: number;
      month?: number;
      filterUserId?: number;
      typeFilter?: TransactionType;
    },
  ) {
    const rows = await this.listRows(role, userId, opts);
    const byBucket = new Map<string, number>();
    for (const r of rows) {
      const d = new Date(r.createdAt);
      const y = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');

      // For `period=year` group by month. Otherwise group by day.
      const key =
        opts.period === 'year'
          ? `${y}-${mm}`
          : `${y}-${mm}-${String(d.getDate()).padStart(2, '0')}`;

      const amt = parseFloat(r.amountUsd);
      byBucket.set(
        key,
        (byBucket.get(key) || 0) + (Number.isFinite(amt) ? amt : 0),
      );
    }

    const sorted = Array.from(byBucket.entries()).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    return sorted.map(([date, totalUsd]) => ({ date, totalUsd }));
  }
}
