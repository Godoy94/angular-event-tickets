import { formatCpf, isValidCpf, maskCpf, onlyDigits } from './cpf';

describe('CPF', () => {
  it('aceita CPFs válidos com e sem máscara', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224725')).toBe(true);
    expect(isValidCpf('111.444.777-35')).toBe(true);
  });

  it('rejeita dígito verificador errado', () => {
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCpf('111.444.777-53')).toBe(false);
  });

  it('rejeita sequências repetidas e tamanhos inválidos', () => {
    expect(isValidCpf('000.000.000-00')).toBe(false);
    expect(isValidCpf('99999999999')).toBe(false);
    expect(isValidCpf('1234567890')).toBe(false);
    expect(isValidCpf('')).toBe(false);
    expect(isValidCpf(null)).toBe(false);
  });

  it('aplica a máscara progressivamente', () => {
    expect(formatCpf('529')).toBe('529');
    expect(formatCpf('5299')).toBe('529.9');
    expect(formatCpf('5299822')).toBe('529.982.2');
    expect(formatCpf('5299822472')).toBe('529.982.247-2');
    expect(formatCpf('52998224725999')).toBe('529.982.247-25');
  });

  it('oculta o CPF mantendo os 2 últimos dígitos', () => {
    expect(maskCpf('529.982.247-25')).toBe('***.***.***-25');
  });

  it('extrai apenas dígitos', () => {
    expect(onlyDigits('a1b2-3')).toBe('123');
    expect(onlyDigits(undefined)).toBe('');
  });
});
