import { TicketType } from '../models/event.model';
import { CartItem, OrderTotals } from '../models/order.model';

/** Taxa de conveniência aplicada sobre o subtotal (10%). */
export const FEE_RATE = 0.1;
/** Máximo de ingressos por pedido. */
export const MAX_TICKETS_PER_ORDER = 6;
/** Tempo de reserva dos assentos no carrinho (10 minutos). */
export const RESERVATION_MS = 10 * 60 * 1000;
/** Parcelamento máximo no cartão. */
export const MAX_INSTALLMENTS = 6;

/** Preço do ingresso conforme o tipo: meia-entrada é 50% da inteira (arredondado). */
export function ticketPrice(basePrice: number, type: TicketType): number {
  return type === 'meia' ? Math.round(basePrice / 2) : basePrice;
}

export function orderTotals(items: readonly CartItem[]): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + ticketPrice(item.basePrice, item.type), 0);
  const fee = Math.round(subtotal * FEE_RATE);
  return { subtotal, fee, total: subtotal + fee, count: items.length };
}

/** Valor de cada parcela (sem juros), em centavos, com a sobra na primeira. */
export function installmentValue(total: number, installments: number): number {
  const n = Math.max(1, Math.floor(installments));
  return Math.ceil(total / n);
}
