import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

const VALID_STATUSES = ['ACTIVE', 'DISABLED', 'PENDING', 'ARCHIVED'] as const;
type UserStatus = typeof VALID_STATUSES[number];

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const rows = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        personType: true,
        countryCode: true,
        createdAt: true,
        client: { select: { businessName: true } },
      },
    });
    return rows.map((r) => ({
      ...r,
      name: `${r.firstName} ${r.lastName}`.trim(),
    }));
  }

  async updateStatus(id: string, status: string) {
    if (!VALID_STATUSES.includes(status as UserStatus)) {
      throw new BadRequestException(`Invalid status: ${status}`);
    }
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const updated = await this.prisma.user.update({
      where: { id },
      data: { status: status as UserStatus },
      select: { id: true, firstName: true, lastName: true, email: true, role: true, status: true },
    });
    return { ...updated, name: `${updated.firstName} ${updated.lastName}`.trim() };
  }
}
