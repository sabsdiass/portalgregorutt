import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

const VALID_STATUSES = ['ACTIVE', 'DISABLED', 'ARCHIVED'] as const;
type ProductStatus = typeof VALID_STATUSES[number];

interface UpdateProductData {
  descriptionPt?: string | null;
  descriptionEs?: string | null;
  imageUrl?: string | null;
  status?: string;
  price?: number | null;
  priceWithTax?: number | null;
}

interface CreateProductData {
  category: string;
  name: string;
  ncm?: string;
  packaging?: string;
  gtin?: string;
  price?: number | null;
  priceWithTax?: number | null;
  descriptionPt?: string | null;
  descriptionEs?: string | null;
  imageUrl?: string | null;
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  findAllAdmin() {
    return this.prisma.product.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async create(data: CreateProductData) {
    const category = data.category?.trim();
    const name = data.name?.trim();

    if (!category) throw new BadRequestException('category requerido');
    if (!name) throw new BadRequestException('name requerido');

    const ncm = data.ncm?.trim() || '';
    const packaging = data.packaging?.trim() || '';
    const gtin = data.gtin?.trim() || await this.generateGtin();

    return this.prisma.product.create({
      data: {
        category,
        name,
        ncm,
        packaging,
        gtin,
        price: data.price ?? null,
        priceWithTax: data.priceWithTax ?? null,
        descriptionPt: normalizeNullableText(data.descriptionPt),
        descriptionEs: normalizeNullableText(data.descriptionEs),
        imageUrl: normalizeNullableText(data.imageUrl),
      },
    });
  }

  private async generateGtin(): Promise<string> {
    let candidate: string;
    do {
      candidate = `AUTO${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    } while (await this.prisma.product.findUnique({ where: { gtin: candidate } }));
    return candidate;
  }

  async update(id: string, data: UpdateProductData) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    if (data.status && !VALID_STATUSES.includes(data.status as ProductStatus)) {
      throw new BadRequestException(`Invalid status: ${data.status}`);
    }

    if (data.price !== undefined && data.price !== null && (isNaN(data.price) || data.price < 0)) {
      throw new BadRequestException('price debe ser >= 0');
    }
    if (data.priceWithTax !== undefined && data.priceWithTax !== null && (isNaN(data.priceWithTax) || data.priceWithTax < 0)) {
      throw new BadRequestException('priceWithTax debe ser >= 0');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        descriptionPt: normalizeNullableText(data.descriptionPt),
        descriptionEs: normalizeNullableText(data.descriptionEs),
        imageUrl: normalizeNullableText(data.imageUrl),
        status: data.status ? (data.status as ProductStatus) : undefined,
        price: data.price !== undefined ? data.price : undefined,
        priceWithTax: data.priceWithTax !== undefined ? data.priceWithTax : undefined,
      },
    });
  }
}

function normalizeNullableText(value: string | null | undefined) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
