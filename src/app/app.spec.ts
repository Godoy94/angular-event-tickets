import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { CartStore } from './core/services/cart.store';
import { EventService } from './core/services/event.service';
import { RESERVATION_MS } from './core/utils/pricing';
import { buildSeatLayout } from './core/utils/seat-map';
import { FakeClock, provideTestApp, q, settle, text } from './testing/test-helpers';

describe('App (shell)', () => {
  let clock: FakeClock;
  beforeEach(() => {
    clock = new FakeClock();
    TestBed.configureTestingModule({ imports: [App], providers: provideTestApp({ clock }) });
  });

  const reserve = () => {
    const event = TestBed.inject(EventService).events()[0];
    const seat = buildSeatLayout(event).seats.find((s) => s.status === 'available')!;
    TestBed.inject(CartStore).toggleSeat(event, seat);
  };

  it('renderiza marca, navegação e link de pular conteúdo', async () => {
    const fixture = TestBed.createComponent(App);
    await settle(fixture);
    expect(text(fixture)).toContain('Palco Aberto');
    expect(q(fixture, 'nav[aria-label="Navegação principal"]')).toBeTruthy();
    expect(q(fixture, '.skip-link')?.getAttribute('href')).toBe('#conteudo');
  });

  it('mostra contador do carrinho e timer de reserva no topo', async () => {
    const fixture = TestBed.createComponent(App);
    reserve();
    await settle(fixture);
    expect(q(fixture, '.nav__cart')?.getAttribute('aria-label')).toBe('Carrinho, 1 ingresso(s)');
    expect(q(fixture, '[role="timer"]')?.textContent).toContain('10:00');
    clock.advance(65_000);
    TestBed.inject(CartStore).tick();
    await settle(fixture);
    expect(q(fixture, '[role="timer"]')?.textContent).toContain('08:55');
  });

  it('avisa quando a reserva expira', async () => {
    const fixture = TestBed.createComponent(App);
    reserve();
    clock.advance(RESERVATION_MS);
    TestBed.inject(CartStore).tick();
    await settle(fixture);
    expect(q(fixture, '[role="alert"]')?.textContent).toContain('Sua reserva expirou');
    expect(q(fixture, '[role="timer"]')).toBeNull();
  });

  it('redireciona a raiz para /eventos', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await settle(fixture);
    expect(TestBed.inject(Router).url).toBe('/eventos');
    expect(q(fixture, 'h1')?.textContent).toContain('Encontre seu próximo show');
  });
});
