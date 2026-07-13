import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma.service';
import { hashPassword } from './password';

const TOKEN_TTL_MINUTES = 60;

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(private readonly prisma: PrismaService) {}

  async requestReset(rawEmail: string): Promise<{ ok: true }> {
    const email = (rawEmail ?? '').trim().toLowerCase();
    if (!email) throw new BadRequestException('Email requerido');

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.status === 'ARCHIVED' || user.status === 'PENDING') {
      return { ok: true };
    }

    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MINUTES * 60 * 1000);

    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    this.logger.log(`[PASSWORD-RESET] Token generado para ${user.email}. Token: ${token}`);
    return { ok: true };
  }

  async confirmReset(rawToken: string, newPassword: string): Promise<{ ok: true }> {
    const token = (rawToken ?? '').trim();
    if (!token) throw new BadRequestException('Token requerido');
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('La nueva contrasena debe tener al menos 8 caracteres');
    }

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const record = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Token invalido o expirado');
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash: hashPassword(newPassword) },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return { ok: true };
  }
}
