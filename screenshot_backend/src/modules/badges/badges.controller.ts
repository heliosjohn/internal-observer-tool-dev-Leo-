import { Controller, Get, UseGuards } from "@nestjs/common";
import { BadgesService } from "./badges.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import type { JwtUser } from "../../common/decorators/current-user.decorator";
import { UserRole } from "@prisma/client";

@Controller("badges")
export class BadgesController {
  constructor(private readonly badges: BadgesService) {}

  @Get("summary")
  @UseGuards(JwtAuthGuard)
  async summary(@CurrentUser() user: JwtUser) {
    return this.badges.summary(user.userId, user.role as UserRole);
  }
}
