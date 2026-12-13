import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PaymentMethod } from '../../core/models/order.model';
import { CartStore } from '../../core/services/cart.store';
import { EventService } from '../../core/services/event.service';
import { OrdersStore } from '../../core/services/orders.store';
import { CLOCK } from '../../core/services/tokens';
import { detectBrand, formatCardNumber, formatExpiry } from '../../core/utils/card';
import { formatCpf } from '../../core/utils/cpf';
import { formatBRL } from '../../core/utils/money';
import { buildOrder } from '../../core/utils/order';
import { installmentValue, MAX_INSTALLMENTS } from '../../core/utils/pricing';
import { mockPixPayload } from '../../core/utils/ticket-code';
import {
  cardNumberValidator,
  cpfValidator,
  expiryValidator,
  firstError,
  fullNameValidator,
} from '../../core/utils/validators';
import { BrlPipe } from '../../shared/brl.pipe';
import { QrCode } from '../../shared/qr-code';
import { ReservationTimer } from '../../shared/reservation-timer';

@Component({
  selector: 'app-checkout-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, BrlPipe, QrCode, ReservationTimer],
  templateUrl: './checkout-page.html',
})
export class CheckoutPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly clock = inject(CLOCK);
  private readonly events = inject(EventService);
  private readonly orders = inject(OrdersStore);
  protected readonly cart = inject(CartStore);

  protected readonly event = computed(() => this.events.byId(this.cart.eventId()));
  protected readonly hasMeia = computed(() => this.cart.items().some((i) => i.type === 'meia'));
  protected readonly submitted = signal(false);

  readonly form = this.fb.group({
    name: ['', [Validators.required, fullNameValidator]],
    email: ['', [Validators.required, Validators.email]],
    cpf: ['', [Validators.required, cpfValidator]],
    meiaDeclaration: [false],
    method: this.fb.control<PaymentMethod>('cartao'),
    card: this.fb.group({
      number: ['', [Validators.required, cardNumberValidator]],
      holder: ['', [Validators.required]],
      expiry: ['', [Validators.required, expiryValidator(this.clock)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      installments: [1],
    }),
    terms: [false, Validators.requiredTrue],
  });

  protected readonly method = toSignal(this.form.controls.method.valueChanges, {
    initialValue: this.form.controls.method.value,
  });
  private readonly cardNumber = toSignal(this.form.controls.card.controls.number.valueChanges, {
    initialValue: '',
  });
  protected readonly brand = computed(() => detectBrand(this.cardNumber()));
  protected readonly installmentOptions = computed(() => {
    const total = this.cart.totals().total;
    return Array.from({ length: MAX_INSTALLMENTS }, (_, i) => ({
      value: i + 1,
      label: `${i + 1}x de ${formatBRL(installmentValue(total, i + 1))} sem juros`,
    }));
  });
  protected readonly pixPayload = computed(() =>
    mockPixPayload(this.cart.totals().total, this.event()?.id ?? 'palco'),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Meia-entrada exige declaração do direito ao benefício.
    const declaration = this.form.controls.meiaDeclaration;
    if (this.hasMeia()) declaration.setValidators(Validators.requiredTrue);

    // Cartão desabilitado no PIX: o grupo deixa de ser validado.
    this.form.controls.method.valueChanges.pipe(takeUntilDestroyed(destroyRef)).subscribe((m) => {
      const card = this.form.controls.card;
      if (m === 'pix') card.disable({ emitEvent: false });
      else card.enable({ emitEvent: false });
    });
  }

  protected error(path: string): string | null {
    const control = this.form.get(path);
    if (!control || control.disabled || !(control.touched || this.submitted())) return null;
    return firstError(control);
  }

  protected mask(path: 'cpf' | 'card.number' | 'card.expiry', event: Event): void {
    const input = event.target as HTMLInputElement;
    const format = { cpf: formatCpf, 'card.number': formatCardNumber, 'card.expiry': formatExpiry }[
      path
    ];
    const formatted = format(input.value);
    this.form.get(path)?.setValue(formatted);
    input.value = formatted;
  }

  submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.cart.tick();
    const event = this.event();
    if (!event || !this.cart.isActive()) {
      void this.router.navigate(['/carrinho']);
      return;
    }
    if (this.form.invalid) {
      this.focusFirstInvalid();
      return;
    }
    const v = this.form.getRawValue();
    const order = buildOrder(
      event,
      this.cart.items(),
      {
        name: v.name,
        email: v.email,
        cpf: v.cpf,
        method: v.method,
        cardNumber: v.card.number,
        installments: Number(v.card.installments),
      },
      this.clock(),
    );
    this.orders.add(order);
    this.cart.clear();
    void this.router.navigate(['/meus-ingressos', order.id], { queryParams: { novo: 1 } });
  }

  private focusFirstInvalid(): void {
    const el = this.document.querySelector<HTMLElement>(
      'app-checkout-page input.ng-invalid, app-checkout-page select.ng-invalid',
    );
    el?.focus();
  }
}
