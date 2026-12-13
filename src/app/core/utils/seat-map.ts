import { Seat, TicketEvent } from '../models/event.model';
import { seededRandom } from './hash';

export const SEAT_SIZE = 24;
export const SEAT_GAP = 8;
export const MAP_WIDTH = 640;
const STEP = SEAT_SIZE + SEAT_GAP;
const STAGE_HEIGHT = 56;
const SECTOR_GAP = 36;

export interface SectorBand {
  sectorId: string;
  name: string;
  color: string;
  labelY: number;
}

export interface SeatLayout {
  seats: Seat[];
  bands: SectorBand[];
  height: number;
}

/**
 * Gera os assentos de um evento com coordenadas SVG. Assentos ocupados são
 * sorteados de forma determinística (por evento) e somados aos já comprados.
 */
export function buildSeatLayout(
  event: TicketEvent,
  soldSeatIds: ReadonlySet<string> = new Set(),
): SeatLayout {
  const seats: Seat[] = [];
  const bands: SectorBand[] = [];
  let y = STAGE_HEIGHT + 24;
  let rowIndex = 0;

  for (const sector of event.sectors) {
    bands.push({ sectorId: sector.id, name: sector.name, color: sector.color, labelY: y + 6 });
    y += 18;
    for (const row of sector.rows) {
      const rowWidth = sector.seatsPerRow * STEP - SEAT_GAP;
      const startX = (MAP_WIDTH - rowWidth) / 2;
      for (let col = 0; col < sector.seatsPerRow; col++) {
        const id = `${sector.id}-${row}${col + 1}`;
        const occupied = soldSeatIds.has(id) || seededRandom(`${event.id}:${id}`) < event.occupancy;
        seats.push({
          id,
          sectorId: sector.id,
          row,
          number: col + 1,
          rowIndex,
          colIndex: col,
          x: startX + col * STEP,
          y,
          status: occupied ? 'occupied' : 'available',
        });
      }
      y += STEP;
      rowIndex++;
    }
    y += SECTOR_GAP - SEAT_GAP;
  }

  return { seats, bands, height: y };
}

export type NavKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';
export const NAV_KEYS: readonly string[] = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
];

/**
 * Calcula o próximo assento ao navegar pelo teclado (roving tabindex).
 * Setas horizontais andam na fileira; verticais vão para o assento mais
 * próximo (no eixo X) da fileira de cima/baixo; Home/End vão às pontas.
 */
export function nextSeat(seats: readonly Seat[], current: Seat, key: NavKey): Seat {
  const row = seats.filter((s) => s.rowIndex === current.rowIndex);
  switch (key) {
    case 'ArrowLeft':
      return row.find((s) => s.colIndex === current.colIndex - 1) ?? current;
    case 'ArrowRight':
      return row.find((s) => s.colIndex === current.colIndex + 1) ?? current;
    case 'Home':
      return row[0] ?? current;
    case 'End':
      return row[row.length - 1] ?? current;
    case 'ArrowUp':
    case 'ArrowDown': {
      const target = current.rowIndex + (key === 'ArrowUp' ? -1 : 1);
      const candidates = seats.filter((s) => s.rowIndex === target);
      if (!candidates.length) return current;
      return candidates.reduce((best, s) =>
        Math.abs(s.x - current.x) < Math.abs(best.x - current.x) ? s : best,
      );
    }
  }
}
