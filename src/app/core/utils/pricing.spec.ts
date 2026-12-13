import { CartItem } from '../models/order.model';
import { formatBRL, formatCountdown } from './money';
import { installmentValue, orderTotals, ticketPrice } from './pricing';

const item = (basePrice: number, type: CartItem['type'] = 'inteira'): CartItem => ({
  eventId: 'e',
  seatId: `s-${Math.random()}`,
  sectorId: 'plateia',
  sectorName: 'Plateia',
  row: 'A',
  number: 1,
  basePrice,
  type,
});

describe('preços', () => {
  it('meia-entrada custa metade da inteira (arredondada)', () => {
    expect(ticketPrice(18000, 'inteira')).toBe(18000);
    expect(ticketPrice(18000, 'meia')).toBe(9000);
    expect(ticketPrice(10501, 'meia')).toBe(5251);
  });

  it('soma subtotal, taxa de 10% e total', () => {
    const totals = orderTotals([item(18000), item(18000, 'meia'), item(10800)]);
    expect(totals).toEqual({ subtotal: 37800, fee: 3780, total: 41580, count: 3 });
  });

  it('carrinho vazio tem total zero', () => {
    expect(orderTotals([])).toEqual({ subtotal: 0, fee: 0, total: 0, count: 0 });
  });

  it('calcula o valor da parcela arredondando para cima', () => {
    expect(installmentValue(29700, 3)).toBe(9900);
    expect(installmentValue(10000, 3)).toBe(3334);
    expect(installmentValue(10000, 0)).toBe(10000);
  });

  it('formata moeda em reais', () => {
    expect(formatBRL(12345)).toBe('R$ 123,45');
    expect(formatBRL(0)).toBe('R$ 0,00');
  });

  it('formata o countdown em mm:ss', () => {
    expect(formatCountdown(600_000)).toBe('10:00');
    expect(formatCountdown(61_500)).toBe('01:02');
    expect(formatCountdown(999)).toBe('00:01');
    expect(formatCountdown(-5)).toBe('00:00');
  });
});
