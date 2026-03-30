import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { FinanceService, FinancePeriod } from "./finance.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import type { JwtUser } from "../../common/decorators/current-user.decorator";
import { TransactionType, UserRole } from "@prisma/client";

@Controller("finance")
export class FinanceController {
  constructor(private readonly finance: FinanceService) {}

  @Get("transactions")
  @UseGuards(JwtAuthGuard)
  async transactions(
    @CurrentUser() user: JwtUser,
    @Query("period") period: string = "month",
    @Query("year") year?: string,
    @Query("month") month?: string,
    @Query("userId") filterUserId?: string,
    @Query("type") typeFilter?: string,
    @Query("page") pageStr?: string,
    @Query("pageSize") pageSizeStr?: string,
  ) {
    const p = (
      ["month", "year", "custom_month"].includes(period) ? period : "month"
    ) as FinancePeriod;
    const y = year ? parseInt(year, 10) : undefined;
    const m = month ? parseInt(month, 10) : undefined;
    const fu = filterUserId ? parseInt(filterUserId, 10) : undefined;

    const tf =
      typeFilter === TransactionType.DEPOSIT ||
      typeFilter === TransactionType.WITHDRAW
        ? (typeFilter as TransactionType)
        : undefined;

    const hasPagination = pageStr !== undefined || pageSizeStr !== undefined;
    const page = Math.max(0, parseInt(pageStr ?? "0", 10) || 0);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(pageSizeStr ?? "10", 10) || 10),
    );

    if (hasPagination) {
      return this.finance.listRowsPaginated(user.role as UserRole, user.userId, {
        period: p,
        year: Number.isFinite(y) ? y : undefined,
        month: Number.isFinite(m) ? m : undefined,
        filterUserId: Number.isFinite(fu) ? fu : undefined,
        typeFilter: tf,
      }, page, pageSize);
    }

    return this.finance.listRows(user.role as UserRole, user.userId, {
      period: p,
      year: Number.isFinite(y) ? y : undefined,
      month: Number.isFinite(m) ? m : undefined,
      filterUserId: Number.isFinite(fu) ? fu : undefined,
      typeFilter: tf,
    });
  }

  @Get("chart")
  @UseGuards(JwtAuthGuard)
  async chart(
    @CurrentUser() user: JwtUser,
    @Query("period") period: string = "month",
    @Query("year") year?: string,
    @Query("month") month?: string,
    @Query("userId") filterUserId?: string,
    @Query("type") typeFilter?: string,
  ) {
    const p = (
      ["month", "year", "custom_month"].includes(period) ? period : "month"
    ) as FinancePeriod;
    const y = year ? parseInt(year, 10) : undefined;
    const m = month ? parseInt(month, 10) : undefined;
    const fu = filterUserId ? parseInt(filterUserId, 10) : undefined;
    const tf =
      typeFilter === TransactionType.DEPOSIT ||
      typeFilter === TransactionType.WITHDRAW
        ? (typeFilter as TransactionType)
        : undefined;
    return this.finance.chartSeries(user.role as UserRole, user.userId, {
      period: p,
      year: Number.isFinite(y) ? y : undefined,
      month: Number.isFinite(m) ? m : undefined,
      filterUserId: Number.isFinite(fu) ? fu : undefined,
      typeFilter: tf,
    });
  }
}
