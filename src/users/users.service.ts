import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return await this.prisma.user.findUnique({ where: { email } });
  }

  async create(data: { email: string; password: string }) {
    return await this.prisma.user.create({ data });
  }

  async findById(id: string) {
    return await this.prisma.user.findUnique({ where: { id } });
  }
}
