import { create } from 'qrcode';

export interface QrMatrix {
  size: number;
  /** true = módulo escuro. */
  isDark: (row: number, col: number) => boolean;
}

/** Gera a matriz do QR Code localmente (sem serviço externo). */
export function qrMatrix(text: string): QrMatrix {
  const { modules } = create(text, { errorCorrectionLevel: 'M' });
  return { size: modules.size, isDark: (r, c) => Boolean(modules.get(r, c)) };
}

/** Converte a matriz em um único path SVG (um quadrado 1x1 por módulo escuro). */
export function qrPath(text: string): { size: number; d: string } {
  const m = qrMatrix(text);
  let d = '';
  for (let r = 0; r < m.size; r++) {
    for (let c = 0; c < m.size; c++) {
      if (m.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    }
  }
  return { size: m.size, d };
}
