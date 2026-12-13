export type EventCategory = 'show' | 'teatro' | 'standup' | 'festival' | 'infantil';

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  show: 'Shows',
  teatro: 'Teatro',
  standup: 'Stand-up',
  festival: 'Festivais',
  infantil: 'Infantil',
};

export type TicketType = 'inteira' | 'meia';

export const TICKET_TYPE_LABELS: Record<TicketType, string> = {
  inteira: 'Inteira',
  meia: 'Meia-entrada',
};

/** Setor do local do evento, com fileiras e preço próprios. */
export interface Sector {
  id: string;
  name: string;
  /** Preço da inteira, em centavos. */
  price: number;
  /** Cor usada no mapa de assentos e na legenda. */
  color: string;
  rows: string[];
  seatsPerRow: number;
}

export interface TicketEvent {
  id: string;
  title: string;
  artist: string;
  category: EventCategory;
  city: string;
  venue: string;
  /** Data/hora em ISO 8601. */
  date: string;
  description: string;
  /** Emoji ilustrativo exibido no cartaz. */
  poster: string;
  /** Gradiente CSS do cartaz. */
  accent: string;
  ageRating: string;
  durationMinutes: number;
  /** Fração (0..1) de assentos já vendidos no mock. */
  occupancy: number;
  sectors: Sector[];
}

export type SeatStatus = 'available' | 'occupied';

export interface Seat {
  id: string;
  sectorId: string;
  row: string;
  number: number;
  /** Índice global da fileira no mapa (para navegação por teclado). */
  rowIndex: number;
  /** Índice da coluna dentro da fileira. */
  colIndex: number;
  x: number;
  y: number;
  status: SeatStatus;
}

export type DatePeriod = '' | 'semana' | 'mes' | 'trimestre';

export const PERIOD_LABELS: Record<Exclude<DatePeriod, ''>, string> = {
  semana: 'Próximos 7 dias',
  mes: 'Próximos 30 dias',
  trimestre: 'Próximos 90 dias',
};

export interface EventFilters {
  q: string;
  city: string;
  category: EventCategory | '';
  period: DatePeriod;
  /** Data mínima (YYYY-MM-DD). */
  from: string;
}

export const EMPTY_FILTERS: EventFilters = { q: '', city: '', category: '', period: '', from: '' };
