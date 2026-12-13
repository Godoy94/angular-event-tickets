import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Seat, TicketEvent } from '../core/models/event.model';
import { EventService } from '../core/services/event.service';
import { buildSeatLayout, SeatLayout } from '../core/utils/seat-map';
import { provideTestApp, q, qa, settle } from '../testing/test-helpers';
import { SeatMap } from './seat-map';

@Component({
  imports: [SeatMap],
  template: `<app-seat-map
    [event]="event"
    [layout]="layout"
    [selectedIds]="selected()"
    (seatToggle)="toggled.push($event)"
  />`,
})
class Host {
  event!: TicketEvent;
  layout!: SeatLayout;
  selected = signal<ReadonlySet<string>>(new Set());
  toggled: Seat[] = [];
}

describe('SeatMap (acessibilidade e teclado)', () => {
  const setup = async () => {
    TestBed.configureTestingModule({ imports: [Host], providers: provideTestApp() });
    const fixture = TestBed.createComponent(Host);
    const event = TestBed.inject(EventService)
      .events()
      .find((e) => e.id === 'aurora-boreal-sp')!;
    fixture.componentInstance.event = event;
    fixture.componentInstance.layout = buildSeatLayout(event);
    await settle(fixture);
    return fixture;
  };
  const key = (el: Element, k: string) =>
    el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

  it('cada assento é um checkbox ARIA com rótulo descritivo', async () => {
    const fixture = await setup();
    const seats = qa(fixture, 'rect.seat');
    expect(seats.length).toBe(fixture.componentInstance.layout.seats.length);
    expect(seats.every((s) => s.getAttribute('role') === 'checkbox')).toBe(true);
    expect(q(fixture, '[data-seat="premium-A1"]')?.getAttribute('aria-label')).toMatch(
      /^Pista Premium, fileira A, assento 1, R\$ 360,00, (disponível|ocupado)$/,
    );
  });

  it('usa roving tabindex: apenas um assento é tabulável', async () => {
    const fixture = await setup();
    const stops = qa(fixture, 'rect.seat[tabindex="0"]');
    expect(stops).toHaveLength(1);
    expect(stops[0].getAttribute('aria-disabled')).toBe('false');
  });

  it('setas movem o foco entre assentos', async () => {
    const fixture = await setup();
    const a1 = q<SVGElement>(fixture, '[data-seat="premium-A1"]')!;
    a1.focus();
    key(a1, 'ArrowRight');
    await settle(fixture);
    expect(document.activeElement?.getAttribute('data-seat')).toBe('premium-A2');
    key(document.activeElement!, 'ArrowDown');
    await settle(fixture);
    expect(document.activeElement?.getAttribute('data-seat')).toBe('premium-B2');
    expect(q(fixture, '[data-seat="premium-B2"]')?.getAttribute('tabindex')).toBe('0');
  });

  it('Enter e Espaço selecionam assentos disponíveis', async () => {
    const fixture = await setup();
    const free = fixture.componentInstance.layout.seats.filter((s) => s.status === 'available');
    key(q(fixture, `[data-seat="${free[0].id}"]`)!, 'Enter');
    key(q(fixture, `[data-seat="${free[1].id}"]`)!, ' ');
    expect(fixture.componentInstance.toggled.map((s) => s.id)).toEqual([free[0].id, free[1].id]);
  });

  it('assentos ocupados não podem ser selecionados', async () => {
    const fixture = await setup();
    const occupied = fixture.componentInstance.layout.seats.find((s) => s.status === 'occupied')!;
    const el = q(fixture, `[data-seat="${occupied.id}"]`)!;
    expect(el.getAttribute('aria-disabled')).toBe('true');
    (el as unknown as HTMLElement).dispatchEvent(new MouseEvent('click'));
    key(el, 'Enter');
    expect(fixture.componentInstance.toggled).toEqual([]);
  });

  it('reflete a seleção em aria-checked e no rótulo', async () => {
    const fixture = await setup();
    const free = fixture.componentInstance.layout.seats.find((s) => s.status === 'available')!;
    fixture.componentInstance.selected.set(new Set([free.id]));
    await settle(fixture);
    const el = q(fixture, `[data-seat="${free.id}"]`)!;
    expect(el.getAttribute('aria-checked')).toBe('true');
    expect(el.getAttribute('aria-label')).toContain('selecionado');
  });
});
