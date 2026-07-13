import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuthUser, Role } from '../auth/auth.types';
import { NotificationsService } from '../notifications/notifications.service';

type UserStatus = 'ACTIVE' | 'DISABLED' | 'PENDING' | 'ARCHIVED';
const ALL_STATUS: UserStatus[] = ['ACTIVE', 'DISABLED', 'PENDING', 'ARCHIVED'];
const ALL_ROLES: Role[] = ['CLIENTE', 'COMERCIAL', 'ADMIN'];

interface ListFilters {
  status?: string;
  role?: string;
  q?: string;
}

interface UpdateUserBody {
  firstName?: string;
  lastName?: string;
  mobilePhone?: string;
  role?: Role;
}

@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(filters: ListFilters) {
    const where: Record<string, unknown> = {};
    if (filters.status && ALL_STATUS.includes(filters.status as UserStatus)) {
      where.status = filters.status;
    }
    if (filters.role && ALL_ROLES.includes(filters.role as Role)) {
      where.role = filters.role;
    }
    if (filters.q && filters.q.trim()) {
      const q = filters.q.trim();
      where.OR = [
        { email: { contains: q } },
        { firstName: { contains: q } },
        { lastName: { contains: q } },
      ];
    }
    const rows = await this.prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        personType: true,
        countryCode: true,
        mobilePhone: true,
        createdAt: true,
        client: { select: { id: true, businessName: true, taxId: true } },
      },
    });
    return rows.map((u) => ({ ...u, name: `${u.firstName} ${u.lastName}`.trim() }));
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        address: true,
        client: {
          include: {
            address: true,
            orders: {
              where: { status: { not: 'DRAFT' } },
              orderBy: { createdAt: 'desc' },
              take: 20,
              select: { id: true, code: true, status: true, estimatedTotal: true, createdAt: true },
            },
          },
        },
      },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return { ...user, name: `${user.firstName} ${user.lastName}`.trim() };
  }

  async activate(id: string, actor: AuthUser) {
    const target = await this.requireTarget(id, actor);
    if (target.status === 'ACTIVE') {
      throw new BadRequestException('La cuenta ya esta activa');
    }
    const updated = await this.prisma.user.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });

    await this.notifications.create(updated.id, 'ACCOUNT_ACTIVATED', {
      title: 'Cuenta activada',
      body: 'Tu cuenta ha sido activada por un administrador. Ya puedes iniciar sesion.',
    });
    return this.findOne(id);
  }

  async disable(id: string, actor: AuthUser) {
    const target = await this.requireTarget(id, actor);
    if (target.id === actor.id) {
      throw new ForbiddenException('No puedes desactivarte a ti mismo');
    }
    if (target.status === 'DISABLED') {
      throw new BadRequestException('La cuenta ya esta desactivada');
    }
    const updated = await this.prisma.user.update({
      where: { id },
      data: { status: 'DISABLED' },
    });

    await this.notifications.create(updated.id, 'ACCOUNT_DISABLED', {
      title: 'Cuenta desactivada',
      body: 'Tu cuenta ha sido desactivada por un administrador.',
    });
    return this.findOne(id);
  }

  async update(id: string, body: UpdateUserBody, actor: AuthUser) {
    await this.requireTarget(id, actor);

    const data: Record<string, unknown> = {};
    if (body.firstName !== undefined) {
      const v = body.firstName.trim();
      if (!v) throw new BadRequestException('firstName vacio');
      if (v.length > 80) throw new BadRequestException('firstName demasiado largo');
      data.firstName = v;
    }
    if (body.lastName !== undefined) {
      const v = body.lastName.trim();
      if (!v) throw new BadRequestException('lastName vacio');
      if (v.length > 80) throw new BadRequestException('lastName demasiado largo');
      data.lastName = v;
    }
    if (body.mobilePhone !== undefined) {
      const v = body.mobilePhone.trim();
      if (!/^\+?[0-9\s-]{6,20}$/.test(v)) throw new BadRequestException('Telefono movil invalido');
      data.mobilePhone = v;
    }
    if (body.role !== undefined) {
      if (!ALL_ROLES.includes(body.role)) throw new BadRequestException('Rol invalido');
      if (actor.role !== 'ADMIN') {
        throw new ForbiddenException('Solo ADMIN puede cambiar el rol');
      }
      data.role = body.role;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Sin cambios');
    }

    await this.prisma.user.update({ where: { id }, data });
    return this.findOne(id);
  }

  private async requireTarget(id: string, actor: AuthUser) {
    if (!id) throw new BadRequestException('Id requerido');
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('Usuario no encontrado');

    if (actor.role === 'COMERCIAL' && target.role !== 'CLIENTE') {
      throw new ForbiddenException('COMERCIAL solo puede gestionar usuarios CLIENTE');
    }
    if (actor.role !== 'ADMIN' && actor.role !== 'COMERCIAL') {
      throw new ForbiddenException('Permisos insuficientes');
    }
    return target;
  }
}
