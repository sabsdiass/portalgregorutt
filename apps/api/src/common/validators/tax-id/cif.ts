const CONTROL_LETTERS = 'JABCDEFGHI';
const LETTER_ONLY = new Set(['K', 'P', 'Q', 'S', 'N', 'W']);
const DIGIT_ONLY = new Set(['A', 'B', 'E', 'H']);
const VALID_FIRST = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'U', 'V', 'W']);

export function isValidCIF(input: string): boolean {
  if (typeof input !== 'string') return false;
  const value = input.trim().toUpperCase().replace(/[\s-]/g, '');
  if (!/^[A-Z][0-9]{7}[0-9A-Z]$/.test(value)) return false;
  const first = value.charAt(0);
  if (!VALID_FIRST.has(first)) return false;

  const digits = value.slice(1, 8);
  const control = value.charAt(8);

  let sumEven = 0;
  let sumOdd = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = parseInt(digits.charAt(i), 10);
    if (i % 2 === 0) {
      const doubled = d * 2;
      sumOdd += Math.floor(doubled / 10) + (doubled % 10);
    } else {
      sumEven += d;
    }
  }
  const total = sumEven + sumOdd;
  const controlDigit = (10 - (total % 10)) % 10;
  const controlLetter = CONTROL_LETTERS.charAt(controlDigit);

  if (LETTER_ONLY.has(first)) return control === controlLetter;
  if (DIGIT_ONLY.has(first)) return control === String(controlDigit);
  return control === String(controlDigit) || control === controlLetter;
}
