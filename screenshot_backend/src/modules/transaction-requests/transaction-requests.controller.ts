import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { TransactionRequestsService } from "./transaction-requests.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import type { JwtUser } from "../../common/decorators/current-user.decorator";
import { TransactionType, UserRole } from "@prisma/client";
import { CreateTransactionRequestDto } from "./dto/create-transaction-request.dto";
import { DecideTransactionRequestDto } from "./dto/decide-transaction-request.dto";
import { MarkReadDto } from "../../common/dto/mark-read.dto";

@Controller("transaction-requests")
export class TransactionRequestsController {
  constructor(private readonly svc: TransactionRequestsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateTransactionRequestDto,
  ) {
    return this.svc.create(user.userId, dto);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async listMine(
    @CurrentUser() user: JwtUser,
    @Query("search") search?: string,
    @Query("status") status?: string,
    @Query("page") pageStr?: string,
    @Query("pageSize") pageSizeStr?: string,
  ) {
    const st =
      status !== undefined && status !== "" ? parseInt(status, 10) : undefined;
    const page = Math.max(0, parseInt(pageStr ?? "0", 10) || 0);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(pageSizeStr ?? "10", 10) || 10),
    );
    return this.svc.listForUser(user.userId, {
      search,
      status: Number.isFinite(st) ? st : undefined,
      page,
      pageSize,
    });
  }

  @Get("admin")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async listAdmin(
    @Query("search") search?: string,
    @Query("user") userFilter?: string,
    @Query("type") type?: string,
    @Query("status") status?: string,
    @Query("page") pageStr?: string,
    @Query("pageSize") pageSizeStr?: string,
  ) {
    const st =
      status !== undefined && status !== "" ? parseInt(status, 10) : undefined;
    const page = Math.max(0, parseInt(pageStr ?? "0", 10) || 0);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(pageSizeStr ?? "10", 10) || 10),
    );
    const typeFilter =
      type === TransactionType.DEPOSIT || type === TransactionType.WITHDRAW
        ? (type as TransactionType)
        : undefined;
    return this.svc.listForAdmin(
      search,
      userFilter,
      typeFilter,
      Number.isFinite(st) ? st : undefined,
      page,
      pageSize,
    );
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  async getOne(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() user: JwtUser,
  ) {
    const row = await this.svc.findOne(id);
    if (user.role !== UserRole.ADMIN && row.userId !== user.userId) {
      throw new ForbiddenException();
    }
    return row;
  }

  @Patch(":id/read")
  @UseGuards(JwtAuthGuard)
  async markRead(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() user: JwtUser,
    @Body() dto: MarkReadDto,
  ) {
    return this.svc.markReadScoped(
      id,
      user.userId,
      user.role as UserRole,
      dto.scope,
    );
  }

  @Patch(":id/decision")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async decide(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: DecideTransactionRequestDto,
  ) {
    return this.svc.decide(id, dto.decision);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  async cancel(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() user: JwtUser,
  ) {
    return this.svc.cancel(id, user.userId, user.role as UserRole);
  }
}
