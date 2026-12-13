import { TicketType } from './event.model';

export interface CartItem {
  eventId: string;
  seatId: string;
  sectorId: string;
  sectorName: string;
  row: string;
  number: number;
  /** Preço da inteira, em centavos. */
  basePrice: number;
  type: TicketType;
}

export type PaymentMethod = 'cartao' | 'pix';

export interface Ticket {
  code: string;
  seatId: string;
  sectorName: string;
  row: string;
  number: number;
  type: TicketType;
  price: number;
}

export interface Order {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  venue: string;
  city: string;
  buyerName: string;
  buyerEmail: string;
  /** CPF apenas com os 3 últimos dígitos visíveis. */
  buyerCpfMasked: string;
  paymentMethod: PaymentMethod;
  /** Ex.: "Visa final 1111" ou "PIX". */
  paymentLabel: string;
  installments: number;
  subtotal: number;
  fee: number;
  total: number;
  createdAt: string;
  tickets: Ticket[];
}

export interface OrderTotals {
  subtotal: number;
  fee: number;
  total: number;
  count: number;
}
