import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CartStore } from '../core/services/cart.store';
import { formatCountdown } from '../core/utils/money';

/** Exibe o tempo restante da reserva (countdown derivado de Signals). */
@Component({
  selector: 'app-reservation-timer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'timer',
    '[class.timer--compact]': 'compact()',
    '[class.timer--danger]': 'cart.isRunningOut()',
  },
  template: `
    <span class="timer__icon" aria-hidden="true">⏳</span>
    <span>
      @if (!compact()) {
        Seus assentos estão reservados por
      } @else {
        <span class="sr-only">Reserva expira em</span>
      }
      <strong role="timer" aria-live="off" class="timer__value">{{ label() }}</strong>
    </span>
    <span class="sr-only" aria-live="polite">{{ announcement() }}</span>
  `,
})
export class ReservationTimer {
  protected readonly cart = inject(CartStore);
  readonly compact = input(false, { transform: (v: boolean | string) => v !== false });
  protected readonly label = computed(() => formatCountdown(this.cart.remainingMs()));
  /** Anuncia apenas marcos importantes para não sobrecarregar leitores de tela. */
  protected readonly announcement = computed(() =>
    this.cart.isRunningOut() && !this.compact() ? 'Atenção: menos de 1 minuto de reserva.' : '',
  );
}
