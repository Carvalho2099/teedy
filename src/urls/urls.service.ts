import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class UrlsService {
  constructor(private prisma: PrismaService) {}

  async shorten(originalUrl: string, ownerId?: string) {
    let code: string;
    do {
      code = randomBytes(4).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 6);
    } while (await this.prisma.shortUrl.findUnique({ where: { code } }));

    return this.prisma.shortUrl.create({
      data: {
        code,
        originalUrl,
        ownerId,
      },
    });
  }

  async findByCode(code: string) {
    return this.prisma.shortUrl.findFirst({ where: { code, deletedAt: null } });
  }

  async incrementClicks(code: string) {
    return this.prisma.shortUrl.update({
      where: { code },
      data: { clickCount: { increment: 1 } },
    });
  }

  async findAllByOwner(ownerId: string) {
    return this.prisma.shortUrl.findMany({
      where: { ownerId, deletedAt: null },
      select: {
        id: true,
        code: true,
        originalUrl: true,
        clickCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateUrl(id: string, ownerId: string, newUrl: string) {
    return this.prisma.shortUrl.updateMany({
      where: { id, ownerId, deletedAt: null },
      data: { originalUrl: newUrl, updatedAt: new Date() },
    });
  }

  async softDelete(id: string, ownerId: string) {
    return this.prisma.shortUrl.updateMany({
      where: { id, ownerId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  }
}
