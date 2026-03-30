import {
  Controller,
  Post,
  Body,
  Request,
  BadRequestException,
  Get,
  UseGuards,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { CreateUserDto } from "./create-user.dto";
import { LoginUserDto } from "./login-user.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import type { JwtUser } from "../../common/decorators/current-user.decorator";
import { UsersService } from "../users/users.service";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: JwtUser) {
    return this.usersService.findOneById(user.userId);
  }

  @Post("login")
  async login(@Body() userLoginDto: LoginUserDto) {
    const result = await this.authService.login(userLoginDto);
    if (result.message === "success") return result;
    if (result.message === "Invalid username or password") {
      throw new UnauthorizedException(result);
    }
    throw new BadRequestException(result);
  }

  @Post("signup")
  async signup(@Body() createUserDto: CreateUserDto, @Request() req) {
    let ipAddress = req.ip as string;
    if (ipAddress?.startsWith("::ffff:")) {
      ipAddress = ipAddress.substring(7);
    }
    if (!ipAddress) {
      throw new BadRequestException("IP address not found");
    }
    if (!createUserDto.username || !createUserDto.password) {
      throw new BadRequestException({
        message: "Username or Password is required",
      });
    }
    const created = await this.authService.signup(createUserDto, ipAddress);
    if (created === null) {
      throw new ConflictException({ message: "already exists" });
    }
    return { message: "success" };
  }
}
