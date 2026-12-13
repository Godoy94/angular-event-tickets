import { TestBed } from '@angular/core/testing';
import { buildEvents } from '../data/events.data';
import { buildOrder } from '../utils/order';
import { BASE_TIME, provideTestApp } from '../../testing/test-helpers';
import { MemoryStorage } from '../../testing/memory-storage';
import { OrdersStore } from './orders.store';

const events = buildEvents(new Date(BASE_TIME));
const makeOrder = (eventIndex: number, seatId: string) => {
  const event = events[eventIndex];
  const sector = event.sectors[0];
  return buildOrder(
    event,
    [
      {
        eventId: event.id,
        seatId,
        sectorId: sector.id,
        sectorName: sector.name,
        row: 'A',
        number: 1,
        basePrice: sector.price,
        type: 'inteira',
      },
    ],
    { name: 'Maria Souza', email: 'm@x.com', cpf: '52998224725', method: 'pix' },
    BASE_TIME + eventIndex,
  );
};

describe('OrdersStore (Meus ingressos)', () => {
  let storage: MemoryStorage;
  beforeEach(() => {
    storage = new MemoryStorage();
    TestBed.configureTestingModule({ providers: provideTestApp({ storage }) });
  });

  it('adiciona pedidos e ordena pela data do evento', () => {
    const store = TestBed.inject(OrdersStore);
    store.add(makeOrder(3, 'x-A1'));
    store.add(makeOrder(0, 'x-A1'));
    expect(store.orders().map((o) => o.eventId)).toEqual([events[0].id, events[3].id]);
    expect(store.ticketCount()).toBe(2);
  });

  it('persiste no storage e recarrega', () => {
    const order = makeOrder(1, 'x-A1');
    TestBed.inject(OrdersStore).add(order);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: provideTestApp({ storage }) });
    expect(TestBed.inject(OrdersStore).byId(order.id)?.eventTitle).toBe(order.eventTitle);
  });

  it('informa os assentos já vendidos de um evento', () => {
    const store = TestBed.inject(OrdersStore);
    store.add(makeOrder(2, 'frente-A1'));
    expect(store.soldSeatIds(events[2].id)).toEqual(new Set(['frente-A1']));
    expect(store.soldSeatIds(events[0].id).size).toBe(0);
  });

  it('ignora JSON corrompido no storage', () => {
    storage.setItem('palco-aberto:meus-ingressos', '{quebrado');
    expect(TestBed.inject(OrdersStore).orders()).toEqual([]);
  });

  it('remove pedidos', () => {
    const store = TestBed.inject(OrdersStore);
    const order = makeOrder(0, 'x-A1');
    store.add(order);
    store.remove(order.id);
    expect(store.orders()).toEqual([]);
  });
});
