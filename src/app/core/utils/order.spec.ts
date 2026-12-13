import { buildEvents } from '../data/events.data';
import { CartItem } from '../models/order.model';
import { BASE_TIME } from '../../testing/test-helpers';
import { buildOrder } from './order';

const event = buildEvents(new Date(BASE_TIME))[0];
const items: CartItem[] = [
  {
    eventId: event.id,
    seatId: 'frente-A1',
    sectorId: 'frente',
    sectorName: 'Frente do palco',
    row: 'A',
    number: 1,
    basePrice: 7000,
    type: 'inteira',
  },
  {
    eventId: event.id,
    seatId: 'frente-A2',
    sectorId: 'frente',
    sectorName: 'Frente do palco',
    row: 'A',
    number: 2,
    basePrice: 7000,
    type: 'meia',
  },
];

describe('buildOrder', () => {
  it('monta pedido com totais, ingressos e dados mascarados', () => {
    const order = buildOrder(
      event,
      items,
      {
        name: ' Maria Souza ',
        email: 'Maria@Exemplo.com',
        cpf: '529.982.247-25',
        method: 'cartao',
        cardNumber: '4111 1111 1111 1111',
        installments: 3,
      },
      BASE_TIME,
    );
    expect(order.id).toMatch(/^PED-/);
    expect(order).toMatchObject({
      eventId: event.id,
      buyerName: 'Maria Souza',
      buyerEmail: 'maria@exemplo.com',
      buyerCpfMasked: '***.***.***-25',
      paymentLabel: 'Visa final 1111',
      installments: 3,
      subtotal: 10500,
      fee: 1050,
      total: 11550,
    });
    expect(order.tickets.map((t) => t.price)).toEqual([7000, 3500]);
    expect(new Set(order.tickets.map((t) => t.code)).size).toBe(2);
  });

  it('pagamento via PIX não tem parcelas nem dados de cartão', () => {
    const order = buildOrder(
      event,
      items,
      { name: 'Ana Lima', email: 'a@b.com', cpf: '52998224725', method: 'pix', installments: 4 },
      BASE_TIME,
    );
    expect(order.paymentLabel).toBe('PIX');
    expect(order.installments).toBe(1);
  });
});
