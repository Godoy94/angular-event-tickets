import { TicketEvent } from '../models/event.model';
import { CartItem, Order, PaymentMethod } from '../models/order.model';
import { cardLabel } from './card';
import { maskCpf } from './cpf';
import { orderTotals, ticketPrice } from './pricing';
import { orderId, ticketCode } from './ticket-code';

export interface CheckoutData {
  name: string;
  email: string;
  cpf: string;
  method: PaymentMethod;
  cardNumber?: string;
  installments?: number;
}

/** Monta o pedido final a partir do carrinho e dos dados validados do checkout. */
export function buildOrder(
  event: TicketEvent,
  items: readonly CartItem[],
  data: CheckoutData,
  now: number,
): Order {
  const id = orderId(now, `${event.id}:${items.map((i) => i.seatId).join(',')}`);
  const totals = orderTotals(items);
  const isCard = data.method === 'cartao';
  return {
    id,
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    venue: event.venue,
    city: event.city,
    buyerName: data.name.trim(),
    buyerEmail: data.email.trim().toLowerCase(),
    buyerCpfMasked: maskCpf(data.cpf),
    paymentMethod: data.method,
    paymentLabel: isCard ? cardLabel(data.cardNumber ?? '') : 'PIX',
    installments: isCard ? (data.installments ?? 1) : 1,
    subtotal: totals.subtotal,
    fee: totals.fee,
    total: totals.total,
    createdAt: new Date(now).toISOString(),
    tickets: items.map((item) => ({
      code: ticketCode(id, item.seatId),
      seatId: item.seatId,
      sectorName: item.sectorName,
      row: item.row,
      number: item.number,
      type: item.type,
      price: ticketPrice(item.basePrice, item.type),
    })),
  };
}
