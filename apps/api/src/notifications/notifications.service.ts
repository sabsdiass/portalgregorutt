import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export type NotificationType = 'ACCOUNT_ACTIVATED' | 'ACCOUNT_DISABLED' | 'PASSWORD_CHANGED' | 'ORDER_STATUS_CHANGED' | 'GENERIC';

interface CreateOptions {
  title: string;
  body: string;
  orderId?: string | null;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, type: NotificationType, options: CreateOptions) {
    return this.prisma.notification.create({
      data: {
        userId,
        type,
        title: options.title,
        body: options.body,
        ...(options.orderId ? { orderId: options.orderId } : {}),
      },
    });
  }

  async listForUser(userId: string, onlyUnread = false) {
    const notifications = await this.prisma.notification.findMany({
      where: {
        userId,
        ...(onlyUnread ? { readAt: null } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        type: true,
        title: true,
        body: true,
        readAt: true,
        createdAt: true,
        orderId: true,
      },
    });
    const unreadCount = await this.prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { notifications, unreadCount };
  }

  async markRead(userId: string, notificationId: string) {
    const found = await this.prisma.notification.findUnique({ where: { id: notificationId } });
    if (!found || found.userId !== userId) {
      throw new NotFoundException('Notificacion no encontrada');
    }
    if (found.readAt) return found;
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }
}
