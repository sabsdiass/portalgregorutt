import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { jwtConfig } from './jwt.config';
import { JwtPayload } from './auth.types';

interface StoredJwtPayload extends JwtPayload {
  exp: number;
  iat: number;
}

@Injectable()
export class TokenService {
  sign(payload: JwtPayload) {
    const now = Math.floor(Date.now() / 1000);
    const storedPayload: StoredJwtPayload = {
      ...payload,
      iat: now,
      exp: now + jwtConfig.expiresInSeconds,
    };

    const encodedHeader = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const encodedPayload = base64UrlEncode(JSON.stringify(storedPayload));
    const signature = sign(`${encodedHeader}.${encodedPayload}`);

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  verify(token: string): JwtPayload {
    const [encodedHeader, encodedPayload, signature] = token.split('.');
    if (!encodedHeader || !encodedPayload || !signature) {
      throw new UnauthorizedException('Invalid token');
    }

    const expectedSignature = sign(`${encodedHeader}.${encodedPayload}`);
    if (!safeEqual(signature, expectedSignature)) {
      throw new UnauthorizedException('Invalid token signature');
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as StoredJwtPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Expired token');
    }

    return {
      sub: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      clientId: payload.clientId,
    };
  }
}

function sign(value: string) {
  return createHmac('sha256', jwtConfig.secret).update(value).digest('base64url');
}

function base64UrlEncode(value: string) {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}
