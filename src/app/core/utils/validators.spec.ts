import { FormControl } from '@angular/forms';
import {
  cardNumberValidator,
  cpfValidator,
  expiryValidator,
  firstError,
  fullNameValidator,
} from './validators';

describe('validadores do checkout', () => {
  it('cpfValidator', () => {
    expect(cpfValidator(new FormControl('529.982.247-25'))).toBeNull();
    expect(cpfValidator(new FormControl('123.456.789-00'))).toEqual({ cpf: true });
    expect(cpfValidator(new FormControl(''))).toBeNull();
  });

  it('cardNumberValidator', () => {
    expect(cardNumberValidator(new FormControl('4111 1111 1111 1111'))).toBeNull();
    expect(cardNumberValidator(new FormControl('4111 1111 1111 1110'))).toEqual({
      cardNumber: true,
    });
  });

  it('fullNameValidator exige nome e sobrenome', () => {
    expect(fullNameValidator(new FormControl('Maria Souza'))).toBeNull();
    expect(fullNameValidator(new FormControl('Maria'))).toEqual({ fullName: true });
  });

  it('expiryValidator usa o relógio injetado', () => {
    const validator = expiryValidator(() => new Date(2026, 11, 13).getTime());
    expect(validator(new FormControl('12/26'))).toBeNull();
    expect(validator(new FormControl('10/26'))).toEqual({ expiry: true });
  });

  it('firstError traduz a primeira mensagem', () => {
    const control = new FormControl('x', cpfValidator);
    expect(firstError(control)).toBe('CPF inválido. Confira os dígitos.');
    expect(firstError(new FormControl('ok'))).toBeNull();
  });
});
