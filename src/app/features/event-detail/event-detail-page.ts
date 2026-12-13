import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Seat } from '../../core/models/event.model';
import { CartStore } from '../../core/services/cart.store';
import { EventService } from '../../core/services/event.service';
import { OrdersStore } from '../../core/services/orders.store';
import { MAX_TICKETS_PER_ORDER } from '../../core/utils/pricing';
import { buildSeatLayout } from '../../core/utils/seat-map';
import { BrlPipe } from '../../shared/brl.pipe';
import { ReservationTimer } from '../../shared/reservation-timer';
import { SeatMap } from '../../shared/seat-map';

@Component({
  selector: 'app-event-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, BrlPipe, SeatMap, ReservationTimer],
  templateUrl: './event-detail-page.html',
})
export class EventDetailPage {
  private readonly events = inject(EventService);
  private readonly orders = inject(OrdersStore);
  protected readonly cart = inject(CartStore);

  readonly eventId = input<string>();

  protected readonly max = MAX_TICKETS_PER_ORDER;
  protected readonly message = signal('');

  readonly event = computed(() => this.events.byId(this.eventId()));
  protected readonly category = computed(() => {
    const e = this.event();
    return e ? CATEGORY_LABELS[e.category] : '';
  });
  readonly layout = computed(() => {
    const e = this.event();
    return e ? buildSeatLayout(e, this.orders.soldSeatIds(e.id)) : null;
  });
  protected readonly availableCount = computed(
    () => this.layout()?.seats.filter((s) => s.status === 'available').length ?? 0,
  );
  /** Itens do carrinho pertencentes a este evento. */
  protected readonly myItems = computed(() =>
    this.cart.eventId() === this.event()?.id ? this.cart.items() : [],
  );
  protected readonly selectedIds = computed(() => new Set(this.myItems().map((i) => i.seatId)));
  protected readonly otherEventInCart = computed(
    () => !this.cart.isEmpty() && this.cart.eventId() !== this.event()?.id,
  );

  onSeatToggle(seat: Seat): void {
    const event = this.event();
    if (!event) return;
    const result = this.cart.toggleSeat(event, seat);
    const name = `fileira ${seat.row}, assento ${seat.number}`;
    const messages: Record<typeof result, string> = {
      added: `Assento ${name} adicionado ao carrinho.`,
      removed: `Assento ${name} removido do carrinho.`,
      replaced: `Carrinho anterior substituído. Assento ${name} adicionado.`,
      limit: `Limite de ${MAX_TICKETS_PER_ORDER} ingressos por pedido atingido.`,
      unavailable: `O assento ${name} não está disponível.`,
    };
    this.message.set(messages[result]);
  }
}
