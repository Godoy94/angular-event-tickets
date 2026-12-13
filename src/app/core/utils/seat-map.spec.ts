import { buildEvents } from '../data/events.data';
import { BASE_TIME } from '../../testing/test-helpers';
import { buildSeatLayout, MAP_WIDTH, nextSeat } from './seat-map';

const event = buildEvents(new Date(BASE_TIME)).find((e) => e.id === 'aurora-boreal-sp')!;

describe('mapa de assentos', () => {
  const layout = buildSeatLayout(event);
  const seat = (id: string) => layout.seats.find((s) => s.id === id)!;

  it('gera todos os assentos de todos os setores', () => {
    const expected = event.sectors.reduce((n, s) => n + s.rows.length * s.seatsPerRow, 0);
    expect(layout.seats).toHaveLength(expected);
    expect(layout.bands.map((b) => b.name)).toEqual(['Pista Premium', 'Plateia', 'Balcão']);
  });

  it('usa ids estáveis no formato setor-fileiraNúmero', () => {
    expect(seat('premium-A1')).toMatchObject({ row: 'A', number: 1, rowIndex: 0, colIndex: 0 });
    expect(seat('plateia-C1').rowIndex).toBe(2);
  });

  it('centraliza as fileiras dentro da largura do mapa', () => {
    const row = layout.seats.filter((s) => s.rowIndex === 0);
    const left = row[0].x;
    const right = MAP_WIDTH - (row[row.length - 1].x + 24);
    expect(Math.abs(left - right)).toBeLessThan(1);
  });

  it('ocupação mock é determinística e próxima da taxa do evento', () => {
    const again = buildSeatLayout(event);
    expect(again.seats.map((s) => s.status)).toEqual(layout.seats.map((s) => s.status));
    const ratio = layout.seats.filter((s) => s.status === 'occupied').length / layout.seats.length;
    expect(ratio).toBeGreaterThan(event.occupancy - 0.2);
    expect(ratio).toBeLessThan(event.occupancy + 0.2);
  });

  it('marca como ocupados os assentos já comprados', () => {
    const free = layout.seats.find((s) => s.status === 'available')!;
    const withSold = buildSeatLayout(event, new Set([free.id]));
    expect(withSold.seats.find((s) => s.id === free.id)!.status).toBe('occupied');
  });

  it('navega horizontalmente e para nas pontas', () => {
    expect(nextSeat(layout.seats, seat('premium-A1'), 'ArrowRight').id).toBe('premium-A2');
    expect(nextSeat(layout.seats, seat('premium-A1'), 'ArrowLeft').id).toBe('premium-A1');
    expect(nextSeat(layout.seats, seat('premium-A5'), 'Home').id).toBe('premium-A1');
    expect(nextSeat(layout.seats, seat('premium-A5'), 'End').id).toBe('premium-A12');
  });

  it('navega verticalmente entre setores pelo assento mais próximo', () => {
    expect(nextSeat(layout.seats, seat('premium-A3'), 'ArrowDown').id).toBe('premium-B3');
    // Plateia tem 14 lugares (2 a mais que a Pista): o assento 4 fica sob o 3.
    expect(nextSeat(layout.seats, seat('premium-B3'), 'ArrowDown').id).toBe('plateia-C4');
    expect(nextSeat(layout.seats, seat('premium-A3'), 'ArrowUp').id).toBe('premium-A3');
    const last = layout.seats[layout.seats.length - 1];
    expect(nextSeat(layout.seats, last, 'ArrowDown').id).toBe(last.id);
  });
});
