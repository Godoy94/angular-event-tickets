import { hashString } from './hash';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function encode(n: number, length: number): string {
  let out = '';
  let value = n;
  for (let i = 0; i < length; i++) {
    out += ALPHABET[value % ALPHABET.length];
    value = Math.floor(value / ALPHABET.length);
  }
  return out;
}

/** Código legível e determinístico do ingresso, ex.: "PA-7KQ2-M9XD". */
export function ticketCode(orderId: string, seatId: string): string {
  const a = hashString(`${orderId}|${seatId}`);
  const b = hashString(`${seatId}|${orderId}|palco`);
  return `PA-${encode(a, 4)}-${encode(b, 4)}`;
}

/** Identificador curto do pedido baseado em data e semente. */
export function orderId(timestamp: number, seed: string): string {
  return `PED-${encode(hashString(`${timestamp}:${seed}`), 6)}`;
}

/** Payload "copia e cola" fictício para o PIX (não é um BR Code real). */
export function mockPixPayload(total: number, reference: string): string {
  const amount = (total / 100).toFixed(2);
  return `00020126PALCOABERTO.MOCK0114${reference}5204000053039865406${amount}5802BR5912PALCO ABERTO6009SAO PAULO6304${encode(hashString(reference + amount), 4)}`;
}
