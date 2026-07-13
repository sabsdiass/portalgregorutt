import { Injectable } from '@nestjs/common';
import { AuthUser } from './auth/auth.types';
import { PrismaService } from './prisma.service';

const ACTIVE_STATUSES = ['RECEIVED', 'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED', 'DISPATCHED', 'IN_TRANSIT', 'AT_DISTRIBUTION', 'OUT_FOR_DELIVERY'] as const;

@Injectable()
export class SummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async clientSummary(user: AuthUser) {
    if (!user.clientId) {
      return { activeOrders: 0, newDocuments: 0, completedOrders: 0 };
    }

    const [activeOrders, newDocuments, completedOrders] = await Promise.all([
      this.prisma.order.count({
        where: { clientId: user.clientId, status: { in: [...ACTIVE_STATUSES] } },
      }),
      this.prisma.document.count({
        where: {
          status: 'PUBLISHED',
          OR: [{ orderId: null }, { order: { clientId: user.clientId } }],
        },
      }),
      this.prisma.order.count({
        where: { clientId: user.clientId, status: 'DELIVERED' },
      }),
    ]);

    return { activeOrders, newDocuments, completedOrders };
  }

  async adminSummary() {
    const [clients, activeOrders] = await Promise.all([
      this.prisma.client.count({ where: { status: 'ACTIVE' } }),
      this.prisma.order.count({
        where: { status: { in: [...ACTIVE_STATUSES] } },
      }),
    ]);

    return { clients, activeOrders };
  }
}
