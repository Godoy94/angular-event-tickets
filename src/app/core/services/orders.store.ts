import { computed, inject, Injectable, signal } from '@angular/core';
import { Order } from '../models/order.model';
import { APP_STORAGE, readJson, writeJson } from './tokens';

const STORAGE_KEY = 'palco-aberto:meus-ingressos';

/** Pedidos concluídos ("Meus ingressos"), persistidos no localStorage. */
@Injectable({ providedIn: 'root' })
export class OrdersStore {
  private readonly storage = inject(APP_STORAGE);
  private readonly _orders = signal<Order[]>(readJson<Order[]>(this.storage, STORAGE_KEY, []));

  readonly orders = computed(() =>
    [...this._orders()].sort((a, b) => a.eventDate.localeCompare(b.eventDate)),
  );
  readonly ticketCount = computed(() =>
    this._orders().reduce((sum, o) => sum + o.tickets.length, 0),
  );

  add(order: Order): void {
    this._orders.update((orders) => [...orders.filter((o) => o.id !== order.id), order]);
    writeJson(this.storage, STORAGE_KEY, this._orders());
  }

  byId(id: string | null | undefined): Order | undefined {
    return this._orders().find((o) => o.id === id);
  }

  /** Assentos já comprados por este navegador, para marcá-los como ocupados. */
  soldSeatIds(eventId: string): Set<string> {
    return new Set(
      this._orders()
        .filter((o) => o.eventId === eventId)
        .flatMap((o) => o.tickets.map((t) => t.seatId)),
    );
  }

  remove(id: string): void {
    this._orders.update((orders) => orders.filter((o) => o.id !== id));
    writeJson(this.storage, STORAGE_KEY, this._orders());
  }
}
