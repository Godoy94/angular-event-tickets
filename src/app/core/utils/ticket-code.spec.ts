import { qrMatrix, qrPath } from './qr';
import { mockPixPayload, orderId, ticketCode } from './ticket-code';

describe('códigos de ingresso e QR', () => {
  it('gera código determinístico no formato PA-XXXX-XXXX', () => {
    const code = ticketCode('PED-ABC', 'plateia-C5');
    expect(code).toMatch(/^PA-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(ticketCode('PED-ABC', 'plateia-C5')).toBe(code);
    expect(ticketCode('PED-ABC', 'plateia-C6')).not.toBe(code);
  });

  it('gera id de pedido único por semente', () => {
    expect(orderId(1, 'a')).toMatch(/^PED-[A-Z2-9]{6}$/);
    expect(orderId(1, 'a')).not.toBe(orderId(2, 'a'));
  });

  it('monta payload PIX simulado com o valor', () => {
    expect(mockPixPayload(14850, 'evento')).toContain('148.50');
    expect(mockPixPayload(14850, 'evento')).toContain('PALCO ABERTO');
  });

  it('gera a matriz do QR Code localmente', () => {
    const m = qrMatrix('PALCOABERTO|PED-1|evento|PA-AAAA-BBBB');
    expect(m.size).toBeGreaterThanOrEqual(21);
    // Os três padrões de posição têm o canto superior esquerdo escuro.
    expect(m.isDark(0, 0)).toBe(true);
    expect(m.isDark(0, m.size - 1)).toBe(true);
    expect(m.isDark(m.size - 1, 0)).toBe(true);
  });

  it('converte o QR em path SVG', () => {
    const { size, d } = qrPath('teste');
    expect(size).toBe(21);
    expect(d.startsWith('M0 0h1v1h-1z')).toBe(true);
  });
});
