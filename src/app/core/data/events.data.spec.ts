import { CATEGORY_LABELS } from '../models/event.model';
import { BASE_TIME } from '../../testing/test-helpers';
import { buildEvents } from './events.data';

describe('dados mock de eventos', () => {
  const events = buildEvents(new Date(BASE_TIME));

  it('tem ids únicos e categorias válidas', () => {
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
    expect(events.every((e) => e.category in CATEGORY_LABELS)).toBe(true);
  });

  it('gera datas futuras relativas à data-base, em ordem cronológica', () => {
    const times = events.map((e) => new Date(e.date).getTime());
    expect(times.every((t) => t > BASE_TIME)).toBe(true);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it('todo evento tem setores com preços positivos e fileiras', () => {
    for (const e of events) {
      expect(e.sectors.length).toBeGreaterThanOrEqual(2);
      expect(e.sectors.every((s) => s.price > 0 && s.rows.length > 0 && s.seatsPerRow > 0)).toBe(
        true,
      );
    }
  });
});
