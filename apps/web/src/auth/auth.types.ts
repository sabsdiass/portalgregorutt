export type Role = 'CLIENTE' | 'COMERCIAL' | 'ADMIN';
export type PersonType = 'INDIVIDUAL' | 'COMPANY';
export type CountryCode = 'ES' | 'BR';
export type RecordStatus = 'ACTIVE' | 'DISABLED' | 'PENDING' | 'ARCHIVED';

export interface AuthUser {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: Role;
  clientId: string | null;
}
