import { isValidNIForNIE } from './nif';
import { isValidCIF } from './cif';
import { isValidCPF } from './cpf';
import { isValidCNPJ } from './cnpj';

export type CountryCode = 'ES' | 'BR';
export type PersonType = 'INDIVIDUAL' | 'COMPANY';

export interface TaxIdValidationResult {
  valid: boolean;
  format: 'NIF' | 'NIE' | 'CIF' | 'CPF' | 'CNPJ' | null;
  message?: string;
}

export function validateTaxId(
  rawValue: string,
  country: CountryCode,
  personType: PersonType,
): TaxIdValidationResult {
  if (!rawValue || typeof rawValue !== 'string') {
    return { valid: false, format: null, message: 'Identificador fiscal vacio' };
  }
  const value = rawValue.trim().toUpperCase();

  if (country === 'ES' && personType === 'INDIVIDUAL') {
    if (isValidNIForNIE(value)) {
      const cleaned = value.replace(/[\s-]/g, '');
      const format: 'NIE' | 'NIF' = /^[XYZ]/.test(cleaned) ? 'NIE' : 'NIF';
      return { valid: true, format };
    }
    return { valid: false, format: null, message: 'NIF/NIE invalido' };
  }

  if (country === 'ES' && personType === 'COMPANY') {
    if (isValidCIF(value)) return { valid: true, format: 'CIF' };
    return { valid: false, format: null, message: 'CIF invalido' };
  }

  if (country === 'BR' && personType === 'INDIVIDUAL') {
    if (isValidCPF(value)) return { valid: true, format: 'CPF' };
    return { valid: false, format: null, message: 'CPF invalido' };
  }

  if (country === 'BR' && personType === 'COMPANY') {
    if (isValidCNPJ(value)) return { valid: true, format: 'CNPJ' };
    return { valid: false, format: null, message: 'CNPJ invalido' };
  }

  return { valid: false, format: null, message: 'Combinacion pais/tipo no soportada' };
}

export { isValidNIF, isValidNIE, isValidNIForNIE } from './nif';
export { isValidCIF } from './cif';
export { isValidCPF } from './cpf';
export { isValidCNPJ } from './cnpj';
