import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { mkdirSync, writeFileSync, createReadStream, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PrismaService } from '../prisma.service';
import { hashPassword, verifyPassword } from '../auth/password';
import { AuthUser } from '../auth/auth.types';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const STORAGE_ROOT = resolve(process.cwd(), 'storage');

interface UpdateProfileBody {
  firstName?: string;
  lastName?: string;
  mobilePhone?: string;
  address?: {
    line1?: string;
    line2?: string | null;
    city?: string;
    region?: string | null;
    postalCode?: string;
  };
}

interface ChangePasswordBody {
  currentPassword?: string;
  newPassword?: string;
}

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(actor: AuthUser) {
    const user = await this.prisma.user.findUnique({
      where: { id: actor.id },
      include: {
        address: true,
        client: { include: { address: true } },
      },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      name: `${user.firstName} ${user.lastName}`.trim(),
      role: user.role,
      status: user.status,
      personType: user.personType,
      countryCode: user.countryCode,
      personalTaxId: user.personalTaxId,
      mobilePhone: user.mobilePhone,
      avatarFileId: user.avatarFileId,
      address: user.address,
      client: user.client,
    };
  }

  async update(actor: AuthUser, body: UpdateProfileBody) {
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

    if (Object.keys(data).length > 0) {
      await this.prisma.user.update({ where: { id: actor.id }, data });
    }

    if (body.address) {
      const me = await this.prisma.user.findUnique({ where: { id: actor.id } });
      if (!me) throw new NotFoundException('Usuario no encontrado');
      const addressData: Record<string, unknown> = {};
      if (body.address.line1 !== undefined) {
        const v = body.address.line1.trim();
        if (!v) throw new BadRequestException('address.line1 vacio');
        addressData.line1 = v;
      }
      if (body.address.line2 !== undefined) {
        addressData.line2 = (body.address.line2 ?? '').toString().trim() || null;
      }
      if (body.address.city !== undefined) {
        const v = body.address.city.trim();
        if (!v) throw new BadRequestException('address.city vacio');
        addressData.city = v;
      }
      if (body.address.region !== undefined) {
        addressData.region = (body.address.region ?? '').toString().trim() || null;
      }
      if (body.address.postalCode !== undefined) {
        const v = body.address.postalCode.trim();
        if (!v) throw new BadRequestException('address.postalCode vacio');
        addressData.postalCode = v;
      }
      if (Object.keys(addressData).length > 0) {
        if (me.addressId) {
          await this.prisma.address.update({ where: { id: me.addressId }, data: addressData });
        } else {
          if (!addressData.line1 || !addressData.city || !addressData.postalCode) {
            throw new BadRequestException('Direccion incompleta');
          }
          const created = await this.prisma.address.create({
            data: {
              line1: String(addressData.line1),
              line2: addressData.line2 as string | null,
              city: String(addressData.city),
              region: addressData.region as string | null,
              postalCode: String(addressData.postalCode),
              countryCode: me.countryCode,
            },
          });
          await this.prisma.user.update({ where: { id: actor.id }, data: { addressId: created.id } });
        }
      }
    }

    return this.getMe(actor);
  }

  async changePassword(actor: AuthUser, body: ChangePasswordBody) {
    const current = body.currentPassword ?? '';
    const next = body.newPassword ?? '';
    if (!current) throw new BadRequestException('currentPassword requerido');
    if (next.length < 8) throw new BadRequestException('newPassword debe tener al menos 8 caracteres');

    const user = await this.prisma.user.findUnique({ where: { id: actor.id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    if (!verifyPassword(current, user.passwordHash)) {
      throw new UnauthorizedException('Contrasena actual incorrecta');
    }

    await this.prisma.user.update({
      where: { id: actor.id },
      data: { passwordHash: hashPassword(next) },
    });
    return { ok: true };
  }

  async uploadAvatar(actor: AuthUser, file: { mimetype: string; size: number; buffer: Buffer; originalname: string }) {
    if (!file) throw new BadRequestException('Archivo requerido');
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      throw new BadRequestException('Formato no soportado. Usa JPEG, PNG o WEBP.');
    }
    if (file.size > MAX_SIZE) {
      throw new BadRequestException('La imagen supera 2 MB.');
    }

    const ext = pickExt(file.mimetype);
    const dir = join(STORAGE_ROOT, 'avatars', actor.id);
    mkdirSync(dir, { recursive: true });

    const internalName = `${actor.id}-${Date.now()}.${ext}`;
    const absPath = join(dir, internalName);
    writeFileSync(absPath, file.buffer);

    const fileAsset = await this.prisma.fileAsset.create({
      data: {
        originalName: file.originalname || internalName,
        internalName,
        mimeType: file.mimetype,
        size: file.size,
        path: `storage/avatars/${actor.id}/${internalName}`,
        ownerId: actor.id,
      },
    });

    await this.prisma.user.update({
      where: { id: actor.id },
      data: { avatarFileId: fileAsset.id },
    });

    return { avatarFileId: fileAsset.id, mimeType: fileAsset.mimeType, size: fileAsset.size };
  }

  async streamAvatar(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { avatar: true },
    });
    if (!user || !user.avatar) throw new NotFoundException('Avatar no encontrado');

    const absPath = resolve(process.cwd(), user.avatar.path);
    if (!absPath.startsWith(STORAGE_ROOT)) {
      throw new BadRequestException('Ruta invalida');
    }
    if (!existsSync(absPath)) throw new NotFoundException('Archivo no encontrado en disco');

    return {
      stream: createReadStream(absPath),
      mimeType: user.avatar.mimeType,
      size: user.avatar.size,
    };
  }
}

function pickExt(mime: string): string {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'bin';
}
