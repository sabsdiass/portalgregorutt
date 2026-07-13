export function isValidCPF(input: string): boolean {
  if (typeof input !== 'string') return false;
  const digits = input.replace(/[^0-9]/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  const computeDV = (slice: string, length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i += 1) {
      sum += parseInt(slice.charAt(i), 10) * (length + 1 - i);
    }
    const rem = (sum * 10) % 11;
    return rem === 10 ? 0 : rem;
  };

  const dv1 = computeDV(digits, 9);
  const dv2 = computeDV(digits, 10);
  return dv1 === parseInt(digits.charAt(9), 10) && dv2 === parseInt(digits.charAt(10), 10);
}
