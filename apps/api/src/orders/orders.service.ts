import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuthUser } from '../auth/auth.types';
import { NotificationsService } from '../notifications/notifications.service';

const NEXT_STATUS: Record<string, string> = {
  RECEIVED: 'PAYMENT_CONFIRMED',
  PAYMENT_CONFIRMED: 'IN_PREPARATION',
  IN_PREPARATION: 'PACKED',
  PACKED: 'DISPATCHED',
  DISPATCHED: 'IN_TRANSIT',
  IN_TRANSIT: 'AT_DISTRIBUTION',
  AT_DISTRIBUTION: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

const PREV_STATUS: Record<string, string> = {
  PAYMENT_CONFIRMED: 'RECEIVED',
  IN_PREPARATION: 'PAYMENT_CONFIRMED',
  PACKED: 'IN_PREPARATION',
  DISPATCHED: 'PACKED',
  IN_TRANSIT: 'DISPATCHED',
  AT_DISTRIBUTION: 'IN_TRANSIT',
  OUT_FOR_DELIVERY: 'AT_DISTRIBUTION',
  DELIVERED: 'OUT_FOR_DELIVERY',
};

const STATUS_LABEL: Record<string, string> = {
  RECEIVED: 'Pedido recebido',
  PAYMENT_CONFIRMED: 'Pagamento confirmado',
  IN_PREPARATION: 'Pedido em preparação',
  PACKED: 'Pedido embalado',
  DISPATCHED: 'Enviado / Despachado',
  IN_TRANSIT: 'Em trânsito',
  AT_DISTRIBUTION: 'No centro de distribuição',
  OUT_FOR_DELIVERY: 'Em rota de entrega',
  DELIVERED: 'Pedido entregue',
  CANCELLED: 'Pedido cancelado',
};

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  findAll(user: AuthUser) {
    const notDraft = { status: { not: 'DRAFT' as const } };
    const where = user.role === 'CLIENTE'
      ? { ...notDraft, clientId: user.clientId! }
      : notDraft;
    return this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { documents: true } },
        client: { select: { businessName: true } },
      },
    });
  }

  async findOne(id: string, user: AuthUser) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        client: { select: { businessName: true } },
        documents: {
          where: { status: 'PUBLISHED' },
          include: { fileAsset: true },
          orderBy: { createdAt: 'desc' },
        },
        items: {
          include: {
            product: {
              select: {
                id: true, name: true, gtin: true, category: true, imageUrl: true,
                documents: {
                  where: { status: 'PUBLISHED' },
                  include: { fileAsset: true },
                },
              },
            },
          },
          orderBy: { product: { name: 'asc' } },
        },
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (user.role === 'CLIENTE' && order.clientId !== user.clientId) {
      throw new ForbiddenException('Access denied');
    }

    return order;
  }

  async advance(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    const next = NEXT_STATUS[order.status];
    if (!next) throw new BadRequestException(`Cannot advance from status: ${order.status}`);

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: next as import('@prisma/client').OrderStatus },
    });

    await this.notifyClient(order.clientId, order.code, next, order.id);
    if (next === 'DELIVERED') {
      await this.notifyStaff(order.code, order.id);
    }
    return updated;
  }

  async updateItem(orderId: string, itemId: string, body: { quantity?: number; unitPrice?: number }) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw new NotFoundException('Order not found');

    const item = order.items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundException('Order item not found');

    const quantity = body.quantity ?? item.quantity;
    const unitPrice = body.unitPrice ?? item.unitPrice;

    if (!Number.isFinite(quantity) || quantity <= 0) throw new BadRequestException('Quantity must be > 0');
    if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new BadRequestException('Unit price must be >= 0');

    const subtotal = parseFloat((quantity * unitPrice).toFixed(2));

    await this.prisma.orderItem.update({
      where: { id: itemId },
      data: { quantity, unitPrice, subtotal },
    });

    const allItems = await this.prisma.orderItem.findMany({ where: { orderId } });
    const estimatedTotal = parseFloat(allItems.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { estimatedTotal },
      include: {
        client: { select: { businessName: true } },
        documents: { where: { status: 'PUBLISHED' }, include: { fileAsset: true }, orderBy: { createdAt: 'desc' } },
        items: {
          include: {
            product: {
              select: {
                id: true, name: true, gtin: true, category: true, imageUrl: true,
                documents: { where: { status: 'PUBLISHED' }, include: { fileAsset: true } },
              },
            },
          },
          orderBy: { product: { name: 'asc' } },
        },
      },
    });

    return updated;
  }

  async revert(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    const prev = PREV_STATUS[order.status];
    if (!prev) throw new BadRequestException(`Cannot revert from status: ${order.status}`);

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: prev as import('@prisma/client').OrderStatus },
    });

    await this.notifyClient(order.clientId, order.code, prev, order.id);
    return updated;
  }

  async cancel(id: string, user: AuthUser) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    if (user.role === 'CLIENTE' && order.clientId !== user.clientId) {
      throw new ForbiddenException('Access denied');
    }
    if (order.status !== 'RECEIVED') {
      throw new BadRequestException('Only orders in RECEIVED status can be cancelled');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    await this.notifyClient(order.clientId, order.code, 'CANCELLED', order.id);
    return updated;
  }

  private async notifyStaff(orderCode: string, orderId: string) {
    const staff = await this.prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'COMERCIAL'] as any }, status: 'ACTIVE' },
      select: { id: true },
    });
    await Promise.all(
      staff.map((u) =>
        this.notifications.create(u.id, 'ORDER_STATUS_CHANGED', {
          title: `Pedido ${orderCode}`,
          body: STATUS_LABEL['DELIVERED'] ?? 'Pedido entregue',
          orderId,
        }),
      ),
    );
  }

  private async notifyClient(clientId: string, orderCode: string, status: string, orderId: string) {
    const users = await this.prisma.user.findMany({
      where: { clientId, role: 'CLIENTE' },
      select: { id: true },
    });
    await Promise.all(
      users.map((u) =>
        this.notifications.create(u.id, 'ORDER_STATUS_CHANGED', {
          title: `Pedido ${orderCode}`,
          body: STATUS_LABEL[status] ?? status,
          orderId,
        }),
      ),
    );
  }
}
