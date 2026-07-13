import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthUser, JwtPayload } from './auth.types';
import { verifyPassword } from './password';
import { PrismaService } from '../prisma.service';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
  ) {}

  async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status === 'PENDING') {
      throw new ForbiddenException('Cuenta pendiente de activacion por un administrador');
    }
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid credentials');
    }

    const fullName = `${user.firstName} ${user.lastName}`.trim();
    const authUser: AuthUser = {
      id: user.id,
      name: fullName,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      clientId: user.clientId,
    };

    const payload: JwtPayload = {
      sub: authUser.id,
      name: authUser.name,
      email: authUser.email,
      role: authUser.role,
      clientId: authUser.clientId,
    };

    return {
      accessToken: this.tokenService.sign(payload),
      user: authUser,
    };
  }
}
