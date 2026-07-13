export type Role = 'CLIENTE' | 'COMERCIAL' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: Role;
  clientId: string | null;
}

export interface JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: Role;
  clientId: string | null;
}
