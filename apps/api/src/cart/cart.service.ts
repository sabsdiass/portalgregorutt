import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AuthUser } from '../auth/auth.types';

function generateCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function round2(n: number): number {
  return parseFloat(n.toFixed(2));
}

const CART_INCLUDE = {
  items: {
    include: {
      product: {
        select: { id: true, name: true, category: true, gtin: true, imageUrl: true, price: true, priceWithTax: true },
      },
    },
    orderBy: { product: { name: 'asc' } } as const,
  },
};

@Injectable()
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async getCart(user: AuthUser) {
    const order = await this.prisma.order.findFirst({
      where: { clientId: user.clientId!, status: 'DRAFT' },
      include: CART_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return { order };
  }

  async addItem(user: AuthUser, productId: string, quantity: number) {
    if (quantity < 1) throw new BadRequestException('Quantity must be at least 1');

    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.status !== 'ACTIVE') throw new NotFoundException('Product not found');

    const unitPrice = product.price ?? 0;

    let cart = await this.prisma.order.findFirst({
      where: { clientId: user.clientId!, status: 'DRAFT' },
      orderBy: { createdAt: 'desc' },
    });

    if (!cart) {
      let code = generateCode();
      while (await this.prisma.order.findUnique({ where: { code } })) {
        code = generateCode();
      }
      cart = await this.prisma.order.create({
        data: { code, clientId: user.clientId!, status: 'DRAFT', estimatedTotal: 0 },
      });
    }

    await this.prisma.orderItem.upsert({
      where: { orderId_productId: { orderId: cart.id, productId } },
      update: { quantity, unitPrice, subtotal: round2(quantity * unitPrice) },
      create: { orderId: cart.id, productId, quantity, unitPrice, subtotal: round2(quantity * unitPrice) },
    });

    await this.recomputeTotal(cart.id);
    return this.getCart(user);
  }

  async updateItem(user: AuthUser, itemId: string, quantity: number) {
    if (quantity < 0) throw new BadRequestException('Invalid quantity');

    const item = await this.prisma.orderItem.findUnique({
      where: { id: itemId },
      include: { order: true },
    });
    if (!item) throw new NotFoundException('Cart item not found');
    if (item.order.clientId !== user.clientId) throw new ForbiddenException('Access denied');
    if (item.order.status !== 'DRAFT') throw new BadRequestException('Order is not a cart');

    if (quantity === 0) {
      await this.prisma.orderItem.delete({ where: { id: itemId } });
    } else {
      await this.prisma.orderItem.update({
        where: { id: itemId },
        data: { quantity, subtotal: round2(quantity * item.unitPrice) },
      });
    }

    await this.recomputeTotal(item.orderId);
    return this.getCart(user);
  }

  async removeItem(user: AuthUser, itemId: string) {
    const item = await this.prisma.orderItem.findUnique({
      where: { id: itemId },
      include: { order: true },
    });
    if (!item) throw new NotFoundException('Cart item not found');
    if (item.order.clientId !== user.clientId) throw new ForbiddenException('Access denied');
    if (item.order.status !== 'DRAFT') throw new BadRequestException('Order is not a cart');

    await this.prisma.orderItem.delete({ where: { id: itemId } });
    await this.recomputeTotal(item.orderId);
    return this.getCart(user);
  }

  async checkout(user: AuthUser) {
    const cart = await this.prisma.order.findFirst({
      where: { clientId: user.clientId!, status: 'DRAFT' },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!cart) throw new NotFoundException('No cart found');
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty');

    let code = generateCode();
    while (await this.prisma.order.findUnique({ where: { code } })) {
      code = generateCode();
    }

    const updated = await this.prisma.order.update({
      where: { id: cart.id },
      data: { status: 'RECEIVED' as any, code },
      include: CART_INCLUDE,
    });

    // Notify all active ADMIN and COMERCIAL users about the new order
    const client = await this.prisma.client.findUnique({
      where: { id: user.clientId! },
      select: { businessName: true },
    });
    const staff = await this.prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'COMERCIAL'] as any }, status: 'ACTIVE' },
      select: { id: true },
    });
    await Promise.all(
      staff.map((u) =>
        this.notifications.create(u.id, 'ORDER_STATUS_CHANGED', {
          title: `Nuevo pedido ${updated.code}`,
          body: client ? `Pedido creado por ${client.businessName}` : 'Nuevo pedido recibido',
          orderId: updated.id,
        }),
      ),
    );

    return updated;
  }

  private async recomputeTotal(orderId: string) {
    const items = await this.prisma.orderItem.findMany({ where: { orderId } });
    const total = round2(items.reduce((sum, i) => sum + i.subtotal, 0));
    await this.prisma.order.update({ where: { id: orderId }, data: { estimatedTotal: total } });
  }
}
