import { Injectable } from "@nestjs/common";
import { UsersService } from "../users/users.service";
import { CreateUserDto } from "./create-user.dto";
import { LoginUserDto } from "./login-user.dto";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { UserRole } from "@prisma/client";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string) {
    const user = await this.usersService.findOne(username);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password: _p, ...rest } = user;
      return rest;
    }
    return null;
  }

  async login(userLoginDto: LoginUserDto) {
    const { username, password } = userLoginDto;
    if (!username || !password) {
      return { message: "Username and password are required" };
    }
    const user = await this.validateUser(username, password);
    if (!user) {
      return { message: "Invalid username or password" };
    }
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    return {
      message: "success",
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        fullname: user.fullname,
        role: user.role,
      },
    };
  }

  async signup(createUserDto: CreateUserDto, ipAddress: string) {
    const existing = await this.usersService.findOne(createUserDto.username);
    if (existing) return null;
    await this.usersService.create(
      createUserDto.username,
      createUserDto.password,
      ipAddress,
      createUserDto.fullname ?? null,
      UserRole.USER,
    );
    return { ok: true };
  }
}
