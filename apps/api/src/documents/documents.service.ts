import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PrismaService } from '../prisma.service';
import { AuthUser } from '../auth/auth.types';

const DOCS_STORAGE_ROOT = resolve(process.cwd(), '..', '..', 'storage', 'documents');

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(user: AuthUser, type?: string) {
    if (user.role === 'CLIENTE') {
      return this.findForClientProducts(user.clientId!, type);
    }
    // Admin/Comercial: all statuses, ordered newest first
    return this.prisma.document.findMany({
      where: {
        ...(type ? { type: type as never } : {}),
      },
      include: {
        fileAsset: true,
        product: { select: { id: true, name: true, gtin: true, category: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findForClientProducts(clientId: string, type?: string) {
    const orderedItems = await this.prisma.orderItem.findMany({
      where: { order: { clientId } },
      select: { productId: true },
      distinct: ['productId'],
    });
    const productIds = orderedItems.map((i) => i.productId);

    return this.prisma.document.findMany({
      where: {
        status: 'PUBLISHED',
        productId: { in: productIds },
        ...(type ? { type: type as never } : {}),
      },
      include: {
        fileAsset: true,
        product: { select: { id: true, name: true, gtin: true, category: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findForProduct(productId: string) {
    return this.prisma.document.findMany({
      where: { status: 'PUBLISHED', productId },
      include: { fileAsset: true },
      orderBy: { type: 'asc' },
    });
  }

  async uploadDocument(
    file: { mimetype: string; size: number; buffer: Buffer; originalname: string },
    body: { productId: string; type: string; name: string },
  ) {
    if (!file) throw new BadRequestException('Archivo requerido');
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Solo se permiten archivos PDF');
    }
    if (file.size > 20 * 1024 * 1024) {
      throw new BadRequestException('El archivo supera 20 MB');
    }

    const { productId, type, name } = body;
    if (!productId) throw new BadRequestException('productId requerido');
    if (!['FDS', 'TECHNICAL_BULLETIN'].includes(type)) {
      throw new BadRequestException('Tipo de documento invalido');
    }

    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Producto no encontrado');

    const dir = join(DOCS_STORAGE_ROOT, type.toLowerCase());
    mkdirSync(dir, { recursive: true });

    const internalName = `${Date.now()}-${productId.slice(-6)}.pdf`;
    const absPath = join(dir, internalName);
    writeFileSync(absPath, file.buffer);

    const relPath = `storage/documents/${type.toLowerCase()}/${internalName}`;

    const fileAsset = await this.prisma.fileAsset.create({
      data: {
        originalName: file.originalname || internalName,
        internalName,
        mimeType: 'application/pdf',
        size: file.size,
        path: relPath,
      },
    });

    // Archive existing PUBLISHED doc of same type + product
    const sibling = await this.prisma.document.findFirst({
      where: { productId, type: type as never, status: 'PUBLISHED' },
      select: { id: true, name: true },
    });
    let archivedPrevious: { id: string; name: string } | null = null;
    if (sibling) {
      await this.prisma.document.update({ where: { id: sibling.id }, data: { status: 'ARCHIVED' } });
      archivedPrevious = sibling;
    }

    const document = await this.prisma.document.create({
      data: {
        productId,
        fileAssetId: fileAsset.id,
        name: (name ?? '').trim() || file.originalname,
        type: type as never,
        version: '1',
        status: 'PUBLISHED',
      },
      include: {
        fileAsset: true,
        product: { select: { id: true, name: true, gtin: true, category: true } },
      },
    });

    return { document, archivedPrevious };
  }

  async updateDocumentStatus(id: string, body: { status: string }) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      select: { id: true, productId: true, type: true, status: true },
    });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    const { status } = body;
    if (!['PUBLISHED', 'DISABLED', 'ARCHIVED'].includes(status)) {
      throw new BadRequestException('Estado invalido');
    }

    let archivedPrevious: { id: string; name: string } | null = null;
    if (status === 'PUBLISHED' && doc.status !== 'PUBLISHED' && doc.productId) {
      const sibling = await this.prisma.document.findFirst({
        where: { productId: doc.productId, type: doc.type, status: 'PUBLISHED', id: { not: id } },
        select: { id: true, name: true },
      });
      if (sibling) {
        await this.prisma.document.update({ where: { id: sibling.id }, data: { status: 'ARCHIVED' } });
        archivedPrevious = sibling;
      }
    }

    const document = await this.prisma.document.update({
      where: { id },
      data: { status: status as never },
      include: {
        fileAsset: true,
        product: { select: { id: true, name: true, gtin: true, category: true } },
      },
    });

    return { document, archivedPrevious };
  }

  async findOneForDownload(id: string, user: AuthUser) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: { fileAsset: true, order: true },
    });

    if (!doc) throw new NotFoundException('Document not found');

    if (user.role === 'CLIENTE') {
      if (doc.status !== 'PUBLISHED') throw new ForbiddenException('Document not available');
      if (doc.orderId && doc.order?.clientId !== user.clientId) {
        throw new ForbiddenException('Access denied');
      }
      if (doc.productId) {
        const hasOrdered = await this.prisma.orderItem.findFirst({
          where: { productId: doc.productId, order: { clientId: user.clientId! } },
        });
        if (!hasOrdered) throw new ForbiddenException('Access denied');
      }
    }
    // Admin/Comercial: can download any status

    return doc;
  }
}
