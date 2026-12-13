import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { isExpiryValid, passesLuhn } from './card';
import { isValidCpf } from './cpf';

export const cpfValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  !control.value || isValidCpf(control.value) ? null : { cpf: true };

export const cardNumberValidator: ValidatorFn = (control) =>
  !control.value || passesLuhn(control.value) ? null : { cardNumber: true };

export const fullNameValidator: ValidatorFn = (control) =>
  !control.value || /^\S{2,}(\s+\S+)+$/.test(String(control.value).trim())
    ? null
    : { fullName: true };

export function expiryValidator(now: () => number): ValidatorFn {
  return (control) =>
    !control.value || isExpiryValid(control.value, new Date(now())) ? null : { expiry: true };
}

/** Mensagens de erro em pt-BR por chave de validação. */
export const ERROR_MESSAGES: Record<string, string> = {
  required: 'Campo obrigatório.',
  email: 'Informe um e-mail válido.',
  cpf: 'CPF inválido. Confira os dígitos.',
  cardNumber: 'Número de cartão inválido.',
  fullName: 'Informe nome e sobrenome.',
  expiry: 'Validade inválida ou cartão vencido (use MM/AA).',
  pattern: 'Formato inválido.',
  requiredTrue: 'É preciso confirmar para continuar.',
};

export function firstError(control: AbstractControl | null): string | null {
  if (!control || !control.errors) return null;
  const key = Object.keys(control.errors)[0];
  return ERROR_MESSAGES[key] ?? 'Valor inválido.';
}
