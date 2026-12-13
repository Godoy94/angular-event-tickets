import { onlyDigits } from './cpf';

export type CardBrand = 'Visa' | 'Mastercard' | 'Amex' | 'Elo' | 'Cartão';

/** Algoritmo de Luhn usado por todas as bandeiras. */
export function passesLuhn(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function detectBrand(value: string): CardBrand {
  const d = onlyDigits(value);
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(d)) {
    return 'Elo';
  }
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  return 'Cartão';
}

/** Máscara 0000 0000 0000 0000 (até 19 dígitos). */
export function formatCardNumber(value: string): string {
  return onlyDigits(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** Máscara MM/AA. */
export function formatExpiry(value: string): string {
  const d = onlyDigits(value).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** Validade MM/AA válida e não vencida em relação a `now`. */
export function isExpiryValid(value: string, now: Date): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value ?? '');
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const current = now.getFullYear() * 12 + now.getMonth();
  const expiry = year * 12 + (month - 1);
  return expiry >= current && expiry <= current + 20 * 12;
}

/** Exibe só os 4 últimos dígitos: "Visa final 1111". */
export function cardLabel(value: string): string {
  return `${detectBrand(value)} final ${onlyDigits(value).slice(-4)}`;
}
