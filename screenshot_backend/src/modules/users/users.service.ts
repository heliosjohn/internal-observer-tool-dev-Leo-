import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { User, UserRole } from "@prisma/client";
import * as bcrypt from "bcrypt";

const safeSelect = {
  id: true,
  username: true,
  fullname: true,
  ipAddress: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type SafeUser = {
  id: number;
  username: string;
  fullname: string | null;
  ipAddress: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(username: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { username } });
  }

  async findOneById(id: number): Promise<SafeUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: safeSelect,
    });
  }

  async findOneByUsername(username: string): Promise<SafeUser | null> {
    return this.prisma.user.findUnique({
      where: { username },
      select: safeSelect,
    });
  }

  async findOneByIpAddress(ipAddress: string): Promise<SafeUser | null> {
    return this.prisma.user.findFirst({
      where: { ipAddress },
      select: safeSelect,
    });
  }

  async create(
    username: string,
    password: string,
    ipAddress: string,
    fullname?: string | null,
    role: UserRole = UserRole.USER,
  ): Promise<SafeUser> {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        ipAddress,
        fullname: fullname ?? null,
        role,
      },
      select: safeSelect,
    });
  }

  async findAll(): Promise<SafeUser[]> {
    return this.prisma.user.findMany({
      select: safeSelect,
      orderBy: { id: "asc" },
    });
  }
}
