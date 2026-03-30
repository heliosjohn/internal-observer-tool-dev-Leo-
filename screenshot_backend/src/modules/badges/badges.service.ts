import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { UserRole } from "@prisma/client";
import {
  REQUEST_APPROVED,
  REQUEST_PENDING,
  REQUEST_REJECTED,
} from "../../common/constants/request-status";

@Injectable()
export class BadgesService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(userId: number, role: UserRole) {
    if (role === UserRole.ADMIN) {
      const [personalUnread, txUnread] = await Promise.all([
        this.prisma.personalRequest.count({
          where: { status: REQUEST_PENDING, isAdminViewed: false },
        }),
        this.prisma.transactionRequest.count({
          where: { status: REQUEST_PENDING, isAdminViewed: false },
        }),
      ]);
      return {
        role,
        personalPendingUnread: personalUnread,
        transactionPendingUnread: txUnread,
      };
    }

    const [userNeedsAttentionPersonal, userNeedsAttentionTx] =
      await Promise.all([
        this.prisma.personalRequest.count({
          where: {
            userId,
            status: { in: [REQUEST_APPROVED, REQUEST_REJECTED] },
            isUserViewed: false,
          },
        }),
        this.prisma.transactionRequest.count({
          where: {
            userId,
            status: { in: [REQUEST_APPROVED, REQUEST_REJECTED] },
            isUserViewed: false,
          },
        }),
      ]);

    const [personalPending, txPending] = await Promise.all([
      this.prisma.personalRequest.count({
        where: { userId, status: REQUEST_PENDING },
      }),
      this.prisma.transactionRequest.count({
        where: { userId, status: REQUEST_PENDING },
      }),
    ]);

    return {
      role,
      personalPending,
      transactionPending: txPending,
      personalDecisionUnread: userNeedsAttentionPersonal,
      transactionDecisionUnread: userNeedsAttentionTx,
    };
  }
}
