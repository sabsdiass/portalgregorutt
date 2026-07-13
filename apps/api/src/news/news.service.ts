import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuthUser } from '../auth/auth.types';

@Injectable()
export class NewsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.news.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { visibleFrom: 'desc' },
    });
  }

  async findAllAdmin() {
    const rows = await this.prisma.news.findMany({
      orderBy: { createdAt: 'desc' },
      include: { createdBy: { select: { firstName: true, lastName: true } } },
    });
    return rows.map((n) => ({
      ...n,
      createdBy: { name: `${n.createdBy.firstName} ${n.createdBy.lastName}`.trim() },
    }));
  }

  create(data: { title: string; content: string; type: string }, user: AuthUser) {
    return this.prisma.news.create({
      data: {
        title: data.title,
        content: data.content,
        type: data.type,
        status: 'DRAFT',
        createdById: user.id,
      },
    });
  }

  async publish(id: string) {
    const news = await this.prisma.news.findUnique({ where: { id } });
    if (!news) throw new NotFoundException('News not found');
    return this.prisma.news.update({
      where: { id },
      data: { status: 'PUBLISHED', visibleFrom: new Date() },
    });
  }

  async unpublish(id: string) {
    const news = await this.prisma.news.findUnique({ where: { id } });
    if (!news) throw new NotFoundException('News not found');
    return this.prisma.news.update({ where: { id }, data: { status: 'DRAFT' } });
  }
}
