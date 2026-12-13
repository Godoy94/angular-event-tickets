import { TestBed } from '@angular/core/testing';
import { Seat, TicketEvent } from '../models/event.model';
import { buildSeatLayout } from '../utils/seat-map';
import { MAX_TICKETS_PER_ORDER, RESERVATION_MS } from '../utils/pricing';
import { FakeClock, provideTestApp } from '../../testing/test-helpers';
import { MemoryStorage } from '../../testing/memory-storage';
import { CartStore } from './cart.store';
import { EventService } from './event.service';

describe('CartStore', () => {
  let clock: FakeClock;
  let storage: MemoryStorage;
  let cart: CartStore;
  let event: TicketEvent;
  let other: TicketEvent;
  let free: Seat[];

  const setup = () => {
    TestBed.configureTestingModule({ providers: provideTestApp({ clock, storage }) });
    cart = TestBed.inject(CartStore);
    const events = TestBed.inject(EventService).events();
    event = events.find((e) => e.id === 'aurora-boreal-sp')!;
    other = events.find((e) => e.id === 'hamlet-sp')!;
    free = buildSeatLayout(event).seats.filter((s) => s.status === 'available');
  };

  beforeEach(() => {
    clock = new FakeClock();
    storage = new MemoryStorage();
    setup();
  });

  it('começa vazio e sem reserva', () => {
    expect(cart.isEmpty()).toBe(true);
    expect(cart.isActive()).toBe(false);
    expect(cart.remainingMs()).toBe(0);
  });

  it('primeiro assento inicia a reserva de 10 minutos', () => {
    expect(cart.toggleSeat(event, free[0])).toBe('added');
    expect(cart.count()).toBe(1);
    expect(cart.expiresAt()).toBe(clock.time + RESERVATION_MS);
    expect(cart.remainingMs()).toBe(RESERVATION_MS);
    expect(cart.items()[0]).toMatchObject({ seatId: free[0].id, type: 'inteira' });
  });

  it('novos assentos não reiniciam o tempo', () => {
    cart.toggleSeat(event, free[0]);
    const expiresAt = cart.expiresAt();
    clock.advance(60_000);
    cart.tick();
    cart.toggleSeat(event, free[1]);
    expect(cart.expiresAt()).toBe(expiresAt);
    expect(cart.remainingMs()).toBe(RESERVATION_MS - 60_000);
  });

  it('clicar de novo remove o assento e zera a reserva quando esvazia', () => {
    cart.toggleSeat(event, free[0]);
    expect(cart.toggleSeat(event, free[0])).toBe('removed');
    expect(cart.isEmpty()).toBe(true);
    expect(cart.expiresAt()).toBeNull();
  });

  it('não permite assentos ocupados', () => {
    const occupied = buildSeatLayout(event).seats.find((s) => s.status === 'occupied')!;
    expect(cart.toggleSeat(event, occupied)).toBe('unavailable');
    expect(cart.isEmpty()).toBe(true);
  });

  it(`limita a ${MAX_TICKETS_PER_ORDER} ingressos por pedido`, () => {
    free.slice(0, MAX_TICKETS_PER_ORDER).forEach((s) => cart.toggleSeat(event, s));
    expect(cart.toggleSeat(event, free[MAX_TICKETS_PER_ORDER])).toBe('limit');
    expect(cart.count()).toBe(MAX_TICKETS_PER_ORDER);
  });

  it('assento de outro evento substitui o carrinho', () => {
    cart.toggleSeat(event, free[0]);
    const otherSeat = buildSeatLayout(other).seats.find((s) => s.status === 'available')!;
    expect(cart.toggleSeat(other, otherSeat)).toBe('replaced');
    expect(cart.eventId()).toBe(other.id);
    expect(cart.count()).toBe(1);
  });

  it('meia-entrada reduz o total pela metade do ingresso', () => {
    cart.toggleSeat(event, free[0]);
    const price = cart.items()[0].basePrice;
    cart.setType(free[0].id, 'meia');
    expect(cart.totals().subtotal).toBe(price / 2);
    expect(cart.totals().fee).toBe(Math.round(price * 0.05));
  });

  it('expira a reserva, libera os assentos e sinaliza o aviso', () => {
    cart.toggleSeat(event, free[0]);
    clock.advance(RESERVATION_MS - 30_000);
    cart.tick();
    expect(cart.isRunningOut()).toBe(true);
    clock.advance(30_000);
    cart.tick();
    expect(cart.isEmpty()).toBe(true);
    expect(cart.expired()).toBe(true);
    cart.dismissExpired();
    expect(cart.expired()).toBe(false);
  });

  it('persiste a reserva e restaura após recarregar', () => {
    cart.toggleSeat(event, free[0]);
    TestBed.resetTestingModule();
    clock.advance(120_000);
    setup();
    expect(cart.count()).toBe(1);
    expect(cart.remainingMs()).toBe(RESERVATION_MS - 120_000);
  });

  it('descarta reserva vencida ao recarregar', () => {
    cart.toggleSeat(event, free[0]);
    TestBed.resetTestingModule();
    clock.advance(RESERVATION_MS + 1);
    setup();
    expect(cart.isEmpty()).toBe(true);
  });

  it('o timer real atualiza o countdown a cada segundo', async () => {
    vi.useFakeTimers();
    try {
      TestBed.resetTestingModule();
      setup();
      cart.toggleSeat(event, free[0]);
      clock.advance(5_000);
      vi.advanceTimersByTime(1_000);
      expect(cart.remainingMs()).toBe(RESERVATION_MS - 5_000);
    } finally {
      TestBed.resetTestingModule();
      vi.useRealTimers();
    }
  });
});
