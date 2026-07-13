const W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function isValidCNPJ(input: string): boolean {
  if (typeof input !== 'string') return false;
  const digits = input.replace(/[^0-9]/g, '');
  if (digits.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(digits)) return false;

  const computeDV = (length: number, weights: number[]) => {
    let sum = 0;
    for (let i = 0; i < length; i += 1) {
      sum += parseInt(digits.charAt(i), 10) * (weights[i] ?? 0);
    }
    const rem = sum % 11;
    return rem < 2 ? 0 : 11 - rem;
  };

  const dv1 = computeDV(12, W1);
  const dv2 = computeDV(13, W2);
  return dv1 === parseInt(digits.charAt(12), 10) && dv2 === parseInt(digits.charAt(13), 10);
}
