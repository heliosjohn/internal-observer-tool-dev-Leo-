import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { UsersService } from "../users/users.service";
import * as fs from "fs";
import * as path from "path";
import { Image } from "@prisma/client";

@Injectable()
export class ImagesService {
  private readonly imageDir = path.join(__dirname, "..", "..", "upload");
  private readonly hostUrl = `http://${process.env.ADMIN_IP || "127.0.0.1"}:${process.env.PORT || "5174"}/upload`;

  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
  ) {
    if (!fs.existsSync(this.imageDir)) {
      fs.mkdirSync(this.imageDir);
    }
  }

  formatDateToString(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  formatDateAndTimeToString(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day}:${hours}:${minutes}:${seconds}`;
  }

  async saveImage(
    ipAddress: string,
    imageBuffer: Buffer,
    work_state: string,
  ): Promise<Image> {
    const user = await this.usersService.findOneByIpAddress(ipAddress);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const date = new Date();
    const dateString = this.formatDateToString(date);
    const userDir = path.join(this.imageDir, dateString, user.username);

    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }

    const imageName = `${Date.now()}${work_state}.jpg`;
    const imagePathFs = path.join(userDir, imageName);
    fs.writeFileSync(imagePathFs, imageBuffer);

    const imageUrl = `${this.hostUrl}/${dateString}/${user.username}/${imageName}`;

    return this.prisma.image.create({
      data: {
        username: user.username,
        ipAddress: user.ipAddress,
        imagePath: imageUrl,
      },
    });
  }

  async getImagesByUsernameAndTimeline(
    username: string,
    date: Date,
  ): Promise<Image[]> {
    const startDate = new Date(date);
    startDate.setUTCHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setUTCHours(23, 59, 59, 999);
    return this.prisma.image.findMany({
      where: {
        username,
        createdAt: { gte: startDate, lte: endDate },
      },
    });
  }

  async countImagesToday(username: string): Promise<number> {
    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setUTCHours(23, 59, 59, 999);
    return this.prisma.image.count({
      where: {
        username,
        createdAt: { gte: startDate, lte: endDate },
      },
    });
  }
}
