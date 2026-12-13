import {
  CATEGORY_LABELS,
  DatePeriod,
  EMPTY_FILTERS,
  EventCategory,
  EventFilters,
  PERIOD_LABELS,
  TicketEvent,
} from '../models/event.model';

const DAY = 24 * 60 * 60 * 1000;
const PERIOD_DAYS: Record<Exclude<DatePeriod, ''>, number> = { semana: 7, mes: 30, trimestre: 90 };

export interface RawFilterParams {
  q?: string | null;
  cidade?: string | null;
  categoria?: string | null;
  periodo?: string | null;
  data?: string | null;
}

const isCategory = (v: string): v is EventCategory => v in CATEGORY_LABELS;
const isPeriod = (v: string): v is Exclude<DatePeriod, ''> => v in PERIOD_LABELS;
const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Converte query params (não confiáveis) em filtros válidos. */
export function parseFilters(params: RawFilterParams): EventFilters {
  const category = (params.categoria ?? '').trim();
  const period = (params.periodo ?? '').trim();
  const from = (params.data ?? '').trim();
  return {
    q: (params.q ?? '').trim(),
    city: (params.cidade ?? '').trim(),
    category: isCategory(category) ? category : '',
    period: isPeriod(period) ? period : '',
    from: isIsoDate(from) ? from : '',
  };
}

/** Converte filtros em query params, omitindo os vazios para URLs limpas. */
export function filtersToQueryParams(f: EventFilters): Record<string, string> {
  const entries: [string, string][] = [
    ['q', f.q],
    ['cidade', f.city],
    ['categoria', f.category],
    ['periodo', f.period],
    ['data', f.from],
  ];
  return Object.fromEntries(entries.filter(([, v]) => v !== ''));
}

export function hasActiveFilters(f: EventFilters): boolean {
  return JSON.stringify(f) !== JSON.stringify(EMPTY_FILTERS);
}

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Aplica busca textual, cidade, categoria, período e data mínima. */
export function filterEvents(
  events: readonly TicketEvent[],
  f: EventFilters,
  now: number,
): TicketEvent[] {
  const q = normalize(f.q);
  const fromTime = f.from ? new Date(`${f.from}T00:00:00`).getTime() : -Infinity;
  const until = f.period ? now + PERIOD_DAYS[f.period] * DAY : Infinity;
  return events.filter((e) => {
    const time = new Date(e.date).getTime();
    if (time < now) return false;
    if (q && !normalize(`${e.title} ${e.artist} ${e.venue}`).includes(q)) return false;
    if (f.city && e.city !== f.city) return false;
    if (f.category && e.category !== f.category) return false;
    if (time < fromTime || time > until) return false;
    return true;
  });
}

export function cityOptions(events: readonly TicketEvent[]): string[] {
  return [...new Set(events.map((e) => e.city))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
