import {
  cardLabel,
  detectBrand,
  formatCardNumber,
  formatExpiry,
  isExpiryValid,
  passesLuhn,
} from './card';

describe('cartão (mock)', () => {
  it('valida números pelo algoritmo de Luhn', () => {
    expect(passesLuhn('4111 1111 1111 1111')).toBe(true);
    expect(passesLuhn('5555555555554444')).toBe(true);
    expect(passesLuhn('4111 1111 1111 1112')).toBe(false);
    expect(passesLuhn('4111')).toBe(false);
  });

  it('detecta a bandeira pelo prefixo', () => {
    expect(detectBrand('4111')).toBe('Visa');
    expect(detectBrand('5555 5555')).toBe('Mastercard');
    expect(detectBrand('2221 00')).toBe('Mastercard');
    expect(detectBrand('3782 822463 10005')).toBe('Amex');
    expect(detectBrand('6362 9700')).toBe('Elo');
    expect(detectBrand('9999')).toBe('Cartão');
  });

  it('mascara o número em grupos de 4', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    expect(formatCardNumber('41a11 1')).toBe('4111 1');
  });

  it('mascara a validade como MM/AA', () => {
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('12')).toBe('12');
    expect(formatExpiry('1230')).toBe('12/30');
    expect(formatExpiry('12/309')).toBe('12/30');
  });

  it('valida a validade em relação à data atual', () => {
    const now = new Date(2026, 11, 13);
    expect(isExpiryValid('12/26', now)).toBe(true);
    expect(isExpiryValid('11/26', now)).toBe(false);
    expect(isExpiryValid('13/27', now)).toBe(false);
    expect(isExpiryValid('01/27', now)).toBe(true);
    expect(isExpiryValid('1227', now)).toBe(false);
    expect(isExpiryValid('01/99', now)).toBe(false);
  });

  it('gera rótulo seguro com bandeira e final', () => {
    expect(cardLabel('4111 1111 1111 1234')).toBe('Visa final 1234');
  });
});
