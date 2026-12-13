import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventService } from '../../core/services/event.service';
import { OrdersStore } from '../../core/services/orders.store';
import { BrlPipe } from '../../shared/brl.pipe';

@Component({
  selector: 'app-my-tickets-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, BrlPipe],
  templateUrl: './my-tickets-page.html',
})
export class MyTicketsPage {
  protected readonly orders = inject(OrdersStore);
  private readonly events = inject(EventService);

  readonly upcoming = computed(() =>
    this.orders.orders().filter((o) => new Date(o.eventDate).getTime() >= this.events.now()),
  );
  readonly past = computed(() =>
    this.orders.orders().filter((o) => new Date(o.eventDate).getTime() < this.events.now()),
  );
}
