import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Seat, TicketEvent, TicketType } from '../models/event.model';
import { CartItem } from '../models/order.model';
import { MAX_TICKETS_PER_ORDER, orderTotals, RESERVATION_MS } from '../utils/pricing';
import { APP_STORAGE, CLOCK, readJson, writeJson } from './tokens';

const STORAGE_KEY = 'palco-aberto:carrinho';

interface PersistedCart {
  items: CartItem[];
  expiresAt: number | null;
}

export type ToggleResult = 'added' | 'removed' | 'limit' | 'unavailable' | 'replaced';

/**
 * Carrinho com reserva temporária: o primeiro assento inicia um countdown
 * (Signals) e, ao zerar, os assentos são liberados automaticamente.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly storage = inject(APP_STORAGE);
  private readonly clock = inject(CLOCK);
  private timer: ReturnType<typeof setInterval> | null = null;

  private readonly _items = signal<CartItem[]>([]);
  private readonly _expiresAt = signal<number | null>(null);
  private readonly _now = signal(this.clock());
  private readonly _expired = signal(false);

  readonly items = this._items.asReadonly();
  readonly expiresAt = this._expiresAt.asReadonly();
  /** true quando a última reserva expirou (para avisar o usuário). */
  readonly expired = this._expired.asReadonly();
  readonly eventId = computed(() => this._items()[0]?.eventId ?? null);
  readonly count = computed(() => this._items().length);
  readonly isEmpty = computed(() => this._items().length === 0);
  readonly totals = computed(() => orderTotals(this._items()));
  readonly remainingMs = computed(() => {
    const expiresAt = this._expiresAt();
    return expiresAt === null ? 0 : Math.max(0, expiresAt - this._now());
  });
  readonly isActive = computed(() => !this.isEmpty() && this.remainingMs() > 0);
  /** Último minuto da reserva: usado para destacar o timer. */
  readonly isRunningOut = computed(() => this.isActive() && this.remainingMs() <= 60_000);
  readonly seatIds = computed(() => new Set(this._items().map((i) => i.seatId)));

  constructor() {
    const saved = readJson<PersistedCart>(this.storage, STORAGE_KEY, {
      items: [],
      expiresAt: null,
    });
    if (saved.expiresAt && saved.expiresAt > this.clock() && saved.items.length) {
      this._items.set(saved.items);
      this._expiresAt.set(saved.expiresAt);
      this.startTimer();
    } else {
      writeJson(this.storage, STORAGE_KEY, { items: [], expiresAt: null });
    }
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  has(seatId: string): boolean {
    return this.seatIds().has(seatId);
  }

  /** Adiciona ou remove um assento. Assentos de outro evento substituem o carrinho. */
  toggleSeat(event: TicketEvent, seat: Seat): ToggleResult {
    if (this.has(seat.id) && this.eventId() === event.id) {
      this.remove(seat.id);
      return 'removed';
    }
    if (seat.status !== 'available') return 'unavailable';

    let result: ToggleResult = 'added';
    if (this.eventId() && this.eventId() !== event.id) {
      this.clear();
      result = 'replaced';
    }
    if (this._items().length >= MAX_TICKETS_PER_ORDER) return 'limit';

    const sector = event.sectors.find((s) => s.id === seat.sectorId);
    if (!sector) return 'unavailable';

    this._items.update((items) => [
      ...items,
      {
        eventId: event.id,
        seatId: seat.id,
        sectorId: sector.id,
        sectorName: sector.name,
        row: seat.row,
        number: seat.number,
        basePrice: sector.price,
        type: 'inteira',
      },
    ]);
    if (this._expiresAt() === null) {
      this._now.set(this.clock());
      this._expiresAt.set(this.clock() + RESERVATION_MS);
      this.startTimer();
    }
    this._expired.set(false);
    this.persist();
    return result;
  }

  setType(seatId: string, type: TicketType): void {
    this._items.update((items) => items.map((i) => (i.seatId === seatId ? { ...i, type } : i)));
    this.persist();
  }

  remove(seatId: string): void {
    this._items.update((items) => items.filter((i) => i.seatId !== seatId));
    if (this._items().length === 0) this.reset();
    this.persist();
  }

  clear(): void {
    this._items.set([]);
    this.reset();
    this.persist();
  }

  dismissExpired(): void {
    this._expired.set(false);
  }

  /** Atualiza o relógio interno e expira a reserva quando o tempo acaba. */
  tick(): void {
    this._now.set(this.clock());
    const expiresAt = this._expiresAt();
    if (expiresAt !== null && this._now() >= expiresAt) {
      this.clear();
      this._expired.set(true);
    }
  }

  private reset(): void {
    this._expiresAt.set(null);
    this.stopTimer();
  }

  private startTimer(): void {
    this.stopTimer();
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private stopTimer(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  private persist(): void {
    writeJson(this.storage, STORAGE_KEY, {
      items: this._items(),
      expiresAt: this._expiresAt(),
    } satisfies PersistedCart);
  }
}
