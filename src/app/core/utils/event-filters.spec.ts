import { buildEvents } from '../data/events.data';
import { EMPTY_FILTERS } from '../models/event.model';
import { BASE_TIME } from '../../testing/test-helpers';
import {
  cityOptions,
  filterEvents,
  filtersToQueryParams,
  hasActiveFilters,
  parseFilters,
} from './event-filters';

const events = buildEvents(new Date(BASE_TIME));
const DAY = 86_400_000;

describe('filtros do catálogo', () => {
  it('converte query params válidos', () => {
    expect(
      parseFilters({
        q: ' samba ',
        cidade: 'São Paulo',
        categoria: 'show',
        periodo: 'mes',
        data: '2026-12-20',
      }),
    ).toEqual({
      q: 'samba',
      city: 'São Paulo',
      category: 'show',
      period: 'mes',
      from: '2026-12-20',
    });
  });

  it('descarta valores inválidos vindos da URL', () => {
    expect(parseFilters({ categoria: 'opera', periodo: 'ano', data: '20/12/2026' })).toEqual(
      EMPTY_FILTERS,
    );
  });

  it('gera query params apenas com filtros preenchidos', () => {
    expect(
      filtersToQueryParams({ ...EMPTY_FILTERS, city: 'Recife', category: 'festival' }),
    ).toEqual({
      cidade: 'Recife',
      categoria: 'festival',
    });
    expect(filtersToQueryParams(EMPTY_FILTERS)).toEqual({});
  });

  it('detecta filtros ativos', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, q: 'x' })).toBe(true);
  });

  it('sem filtros mostra todos os eventos futuros', () => {
    expect(filterEvents(events, EMPTY_FILTERS, BASE_TIME)).toHaveLength(events.length);
  });

  it('busca por texto ignorando acentos e caixa', () => {
    const result = filterEvents(events, { ...EMPTY_FILTERS, q: 'ORQUESTRA' }, BASE_TIME);
    expect(result.map((e) => e.id)).toContain('orquestra-pop-poa');
    expect(filterEvents(events, { ...EMPTY_FILTERS, q: 'guaiba' }, BASE_TIME)).toHaveLength(1);
  });

  it('filtra por cidade e categoria', () => {
    const result = filterEvents(
      events,
      { ...EMPTY_FILTERS, city: 'São Paulo', category: 'teatro' },
      BASE_TIME,
    );
    expect(result.map((e) => e.id)).toEqual(['hamlet-sp']);
  });

  it('filtra por período a partir de agora', () => {
    const week = filterEvents(events, { ...EMPTY_FILTERS, period: 'semana' }, BASE_TIME);
    expect(week.length).toBeGreaterThan(0);
    expect(week.every((e) => new Date(e.date).getTime() <= BASE_TIME + 7 * DAY)).toBe(true);
  });

  it('filtra pela data mínima', () => {
    const from = new Date(BASE_TIME + 30 * DAY);
    const iso = `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}-${String(from.getDate()).padStart(2, '0')}`;
    const result = filterEvents(events, { ...EMPTY_FILTERS, from: iso }, BASE_TIME);
    expect(result.map((e) => e.id).sort()).toEqual([
      'festival-serra-bh',
      'hamlet-sp',
      'orquestra-pop-poa',
    ]);
  });

  it('oculta eventos que já aconteceram', () => {
    expect(filterEvents(events, EMPTY_FILTERS, BASE_TIME + 400 * DAY)).toHaveLength(0);
  });

  it('lista cidades únicas em ordem alfabética', () => {
    expect(cityOptions(events)).toEqual([
      'Belo Horizonte',
      'Curitiba',
      'Porto Alegre',
      'Recife',
      'Rio de Janeiro',
      'São Paulo',
    ]);
  });
});
