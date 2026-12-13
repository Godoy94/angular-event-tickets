import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TICKET_TYPE_LABELS, TicketType } from '../../core/models/event.model';
import { CartStore } from '../../core/services/cart.store';
import { EventService } from '../../core/services/event.service';
import { FEE_RATE, ticketPrice } from '../../core/utils/pricing';
import { BrlPipe } from '../../shared/brl.pipe';
import { ReservationTimer } from '../../shared/reservation-timer';

@Component({
  selector: 'app-cart-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, BrlPipe, ReservationTimer],
  templateUrl: './cart-page.html',
})
export class CartPage {
  protected readonly cart = inject(CartStore);
  private readonly events = inject(EventService);

  protected readonly feePercent = FEE_RATE * 100;
  protected readonly typeOptions = (Object.keys(TICKET_TYPE_LABELS) as TicketType[]).map(
    (value) => ({
      value,
      label: TICKET_TYPE_LABELS[value],
    }),
  );
  protected readonly event = computed(() => this.events.byId(this.cart.eventId()));
  protected readonly hasMeia = computed(() => this.cart.items().some((i) => i.type === 'meia'));
  protected readonly price = ticketPrice;

  onTypeChange(seatId: string, value: string): void {
    this.cart.setType(seatId, value === 'meia' ? 'meia' : 'inteira');
  }
}
