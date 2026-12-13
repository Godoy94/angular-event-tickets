import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CartStore } from '../services/cart.store';
import { EventService } from '../services/event.service';
import { OrdersStore } from '../services/orders.store';
import { buildOrder } from '../utils/order';
import { RESERVATION_MS } from '../utils/pricing';
import { buildSeatLayout } from '../utils/seat-map';
import { FakeClock, provideTestApp } from '../../testing/test-helpers';

describe('guards', () => {
  let clock: FakeClock;
  beforeEach(() => {
    clock = new FakeClock();
    TestBed.configureTestingModule({ providers: provideTestApp({ clock }) });
  });

  const reserveSeat = () => {
    const event = TestBed.inject(EventService).events()[0];
    const seat = buildSeatLayout(event).seats.find((s) => s.status === 'available')!;
    TestBed.inject(CartStore).toggleSeat(event, seat);
    return { event, seat };
  };

  it('cartGuard redireciona para o carrinho quando vazio', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/checkout');
    expect(router.url).toBe('/carrinho');
  });

  it('cartGuard libera o checkout com reserva ativa', async () => {
    reserveSeat();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/checkout');
    expect(router.url).toBe('/checkout');
  });

  it('cartGuard bloqueia quando a reserva expirou', async () => {
    reserveSeat();
    clock.advance(RESERVATION_MS);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/checkout');
    expect(router.url).toBe('/carrinho');
    expect(TestBed.inject(CartStore).expired()).toBe(true);
  });

  it('orderGuard redireciona pedidos inexistentes', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/meus-ingressos/PED-NADA');
    expect(router.url).toBe('/meus-ingressos');
  });

  it('orderGuard libera pedidos existentes', async () => {
    const { event, seat } = reserveSeat();
    const order = buildOrder(
      event,
      TestBed.inject(CartStore).items(),
      { name: 'Maria Souza', email: 'm@x.com', cpf: '52998224725', method: 'pix' },
      clock.time,
    );
    TestBed.inject(OrdersStore).add(order);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(`/meus-ingressos/${order.id}`);
    expect(router.url).toBe(`/meus-ingressos/${order.id}`);
    expect(order.tickets[0].seatId).toBe(seat.id);
  });
});
