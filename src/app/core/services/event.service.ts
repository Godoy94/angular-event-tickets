import { computed, inject, Injectable, signal } from '@angular/core';
import { buildEvents } from '../data/events.data';
import { TicketEvent } from '../models/event.model';
import { cityOptions } from '../utils/event-filters';
import { CLOCK } from './tokens';

/** Catálogo de eventos mock (dados locais, datas relativas a hoje). */
@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly clock = inject(CLOCK);
  readonly events = signal<TicketEvent[]>(buildEvents(new Date(this.clock()))).asReadonly();
  readonly cities = computed(() => cityOptions(this.events()));

  byId(id: string | null | undefined): TicketEvent | undefined {
    return this.events().find((e) => e.id === id);
  }

  now(): number {
    return this.clock();
  }
}
