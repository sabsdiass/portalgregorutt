export type PersonType = 'INDIVIDUAL' | 'COMPANY';
export type CountryCode = 'ES' | 'BR';

export interface AddressInput {
  line1?: string;
  line2?: string | null;
  city?: string;
  region?: string | null;
  postalCode?: string;
}

export interface CompanyInput {
  businessName?: string;
  address?: AddressInput;
}

export interface RegisterBody {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  personType?: PersonType;
  countryCode?: CountryCode;
  mobilePhone?: string;
  taxId?: string;
  address?: AddressInput;
  company?: CompanyInput;
}
