export const onlyDigits = (value: string | null | undefined) => (value ?? '').replace(/\D/g, '');

function checkDigit(digits: number[], factorStart: number): number {
  const sum = digits.reduce((acc, d, i) => acc + d * (factorStart - i), 0);
  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
}

/** Valida CPF pelos dois dígitos verificadores (aceita com ou sem máscara). */
export function isValidCpf(value: string | null | undefined): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const nums = cpf.split('').map(Number);
  const d1 = checkDigit(nums.slice(0, 9), 10);
  const d2 = checkDigit(nums.slice(0, 10), 11);
  return d1 === nums[9] && d2 === nums[10];
}

/** Aplica a máscara 000.000.000-00 progressivamente enquanto o usuário digita. */
export function formatCpf(value: string | null | undefined): string {
  const d = onlyDigits(value).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

/** Oculta o CPF deixando apenas os dois últimos dígitos (***.***.***-00). */
export function maskCpf(value: string): string {
  const d = onlyDigits(value);
  return `***.***.***-${d.slice(-2).padStart(2, '*')}`;
}
