import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Seat, TicketEvent } from '../core/models/event.model';
import { formatBRL } from '../core/utils/money';
import {
  MAP_WIDTH,
  NAV_KEYS,
  NavKey,
  nextSeat,
  SEAT_SIZE,
  SeatLayout,
} from '../core/utils/seat-map';

/**
 * Mapa de assentos em SVG, acessível: cada assento é um checkbox ARIA com
 * roving tabindex (Tab entra no mapa; setas, Home e End navegam; Enter/Espaço selecionam).
 */
@Component({
  selector: 'app-seat-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './seat-map.html',
})
export class SeatMap {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly event = input.required<TicketEvent>();
  readonly layout = input.required<SeatLayout>();
  readonly selectedIds = input<ReadonlySet<string>>(new Set());
  readonly seatToggle = output<Seat>();

  protected readonly width = MAP_WIDTH;
  protected readonly size = SEAT_SIZE;
  private readonly focusedId = signal<string | null>(null);

  protected readonly sectorById = computed(
    () => new Map(this.event().sectors.map((s) => [s.id, s])),
  );

  /** Assento que recebe tabindex=0: o focado, senão o primeiro disponível. */
  protected readonly tabStopId = computed(() => {
    const seats = this.layout().seats;
    const focused = this.focusedId();
    if (focused && seats.some((s) => s.id === focused)) return focused;
    return (seats.find((s) => s.status === 'available') ?? seats[0])?.id ?? null;
  });

  protected isSelected(seat: Seat): boolean {
    return this.selectedIds().has(seat.id);
  }

  protected label(seat: Seat): string {
    const sector = this.sectorById().get(seat.sectorId);
    const state =
      seat.status === 'occupied' ? 'ocupado' : this.isSelected(seat) ? 'selecionado' : 'disponível';
    return `${sector?.name ?? ''}, fileira ${seat.row}, assento ${seat.number}, ${formatBRL(sector?.price ?? 0)}, ${state}`;
  }

  protected fill(seat: Seat): string {
    if (this.isSelected(seat)) return '#111827';
    if (seat.status === 'occupied') return '#d1d5db';
    return this.sectorById().get(seat.sectorId)?.color ?? '#6b7280';
  }

  protected onFocus(seat: Seat): void {
    this.focusedId.set(seat.id);
  }

  protected onKeydown(event: KeyboardEvent, seat: Seat): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggle(seat);
      return;
    }
    if (!NAV_KEYS.includes(event.key)) return;
    event.preventDefault();
    const target = nextSeat(this.layout().seats, seat, event.key as NavKey);
    this.focusSeat(target.id);
  }

  protected toggle(seat: Seat): void {
    this.focusedId.set(seat.id);
    if (seat.status === 'occupied') return;
    this.seatToggle.emit(seat);
  }

  focusSeat(id: string): void {
    this.focusedId.set(id);
    this.host.nativeElement.querySelector<SVGElement>(`[data-seat="${id}"]`)?.focus();
  }
}
