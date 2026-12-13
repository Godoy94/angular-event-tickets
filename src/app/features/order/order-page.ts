import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TICKET_TYPE_LABELS } from '../../core/models/event.model';
import { OrdersStore } from '../../core/services/orders.store';
import { BrlPipe } from '../../shared/brl.pipe';
import { QrCode } from '../../shared/qr-code';

@Component({
  selector: 'app-order-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, BrlPipe, QrCode],
  templateUrl: './order-page.html',
})
export class OrderPage {
  private readonly orders = inject(OrdersStore);
  readonly orderId = input<string>();
  /** Query param presente logo após a compra. */
  readonly novo = input<string>();

  protected readonly typeLabels = TICKET_TYPE_LABELS;
  readonly order = computed(() => this.orders.byId(this.orderId()));

  /** Conteúdo codificado no QR: validável na portaria (mock). */
  protected qrValue(code: string): string {
    const o = this.order();
    return `PALCOABERTO|${o?.id}|${o?.eventId}|${code}`;
  }

  print(): void {
    window.print();
  }
}
