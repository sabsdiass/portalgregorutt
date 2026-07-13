const NIF_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

export function isValidNIF(input: string): boolean {
  if (typeof input !== 'string') return false;
  const value = input.trim().toUpperCase().replace(/[\s-]/g, '');
  if (!/^[0-9]{8}[A-Z]$/.test(value)) return false;
  const number = parseInt(value.slice(0, 8), 10);
  const expected = NIF_LETTERS.charAt(number % 23);
  return value.charAt(8) === expected;
}

export function isValidNIE(input: string): boolean {
  if (typeof input !== 'string') return false;
  const value = input.trim().toUpperCase().replace(/[\s-]/g, '');
  if (!/^[XYZ][0-9]{7}[A-Z]$/.test(value)) return false;
  const prefixMap: Record<string, string> = { X: '0', Y: '1', Z: '2' };
  const prefixDigit = prefixMap[value.charAt(0)] ?? '0';
  const number = parseInt(prefixDigit + value.slice(1, 8), 10);
  const expected = NIF_LETTERS.charAt(number % 23);
  return value.charAt(8) === expected;
}

export function isValidNIForNIE(input: string): boolean {
  return isValidNIF(input) || isValidNIE(input);
}
