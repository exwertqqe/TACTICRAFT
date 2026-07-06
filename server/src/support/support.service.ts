import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SupportMessageStatus } from '@prisma/client';

@Injectable()
export class SupportService {
  constructor(private prisma: PrismaService) {}

  async create(data: { name?: string; contact: string; message: string; sessionId?: string }) {
    return this.prisma.supportMessage.create({
      data: {
        ...data,
      },
      include: {
        replies: { orderBy: { createdAt: 'asc' } }
      }
    });
  }

  async getBySessionId(sessionId: string) {
    return this.prisma.supportMessage.findFirst({
      where: { sessionId },
      include: {
        replies: { orderBy: { createdAt: 'asc' } }
      }
    });
  }

  async reply(supportMessageId: number, message: string, isAdmin: boolean = false) {
    // If Admin replies, maybe update status to READ or IN_PROGRESS automatically later
    return this.prisma.supportReply.create({
      data: {
        supportMessageId,
        message,
        isAdmin
      }
    });
  }

  async findAll() {
    return this.prisma.supportMessage.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        replies: { orderBy: { createdAt: 'asc' } }
      }
    });
  }

  async updateStatus(id: number, status: SupportMessageStatus) {
    return this.prisma.supportMessage.update({
      where: { id },
      data: { status },
    });
  }
}
