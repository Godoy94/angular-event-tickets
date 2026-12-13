import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CartStore } from '../core/services/cart.store';
import { EventService } from '../core/services/event.service';
import { OrdersStore } from '../core/services/orders.store';
import { buildSeatLayout } from '../core/utils/seat-map';
import { MemoryStorage } from '../testing/memory-storage';
import { buttonByText, FakeClock, provideTestApp, settle, typeInto } from '../testing/test-helpers';

describe('páginas', () => {
  let harness: RouterTestingHarness;
  let storage: MemoryStorage;

  beforeEach(async () => {
    storage = new MemoryStorage();
    TestBed.configureTestingModule({
      providers: provideTestApp({ storage, clock: new FakeClock() }),
    });
    harness = await RouterTestingHarness.create();
  });

  const root = () => harness.routeNativeElement as HTMLElement;
  const $ = <T extends Element = HTMLElement>(sel: string) => root().querySelector<T>(sel);
  const $$ = <T extends Element = HTMLElement>(sel: string) =>
    Array.from(root().querySelectorAll<T>(sel));
  const stable = () => settle(harness.fixture);

  const reserve = (eventId = 'aurora-boreal-sp', count = 1) => {
    const event = TestBed.inject(EventService).byId(eventId)!;
    buildSeatLayout(event)
      .seats.filter((s) => s.status === 'available')
      .slice(0, count)
      .forEach((s) => TestBed.inject(CartStore).toggleSeat(event, s));
    return event;
  };

  describe('catálogo', () => {
    it('lista todos os eventos sem filtros', async () => {
      await harness.navigateByUrl('/eventos');
      expect($$('app-event-card')).toHaveLength(TestBed.inject(EventService).events().length);
    });

    it('lê filtros da URL e preenche o formulário', async () => {
      await harness.navigateByUrl('/eventos?cidade=S%C3%A3o%20Paulo&categoria=teatro');
      await stable();
      expect($$('app-event-card')).toHaveLength(1);
      expect($<HTMLSelectElement>('#f-city')!.value).toBe('São Paulo');
      expect(root().textContent).toContain('1 evento encontrado');
    });

    it('alterar um filtro atualiza a URL', async () => {
      await harness.navigateByUrl('/eventos');
      const select = $<HTMLSelectElement>('#f-category')!;
      select.value = 'festival';
      select.dispatchEvent(new Event('change'));
      await settle(harness.fixture, 300);
      expect(TestBed.inject(Router).url).toBe('/eventos?categoria=festival');
      expect($$('app-event-card')).toHaveLength(2);
    });

    it('mostra estado vazio e limpa filtros', async () => {
      await harness.navigateByUrl('/eventos?q=inexistente');
      await stable();
      expect(root().textContent).toContain('Nenhum evento corresponde');
      buttonByText(harness.fixture, 'Ver todos os eventos')!.click();
      await settle(harness.fixture, 10);
      expect(TestBed.inject(Router).url).toBe('/eventos');
    });
  });

  describe('página do evento', () => {
    it('exibe detalhes, setores e seleciona assento no mapa', async () => {
      await harness.navigateByUrl('/eventos/aurora-boreal-sp');
      expect($('h1')!.textContent).toContain('Aurora Boreal');
      expect($$('.sector-list li')).toHaveLength(3);
      const seat = $('rect.seat[aria-disabled="false"]')!;
      seat.dispatchEvent(new MouseEvent('click'));
      await stable();
      expect(TestBed.inject(CartStore).count()).toBe(1);
      expect(root().textContent).toContain('Revisar carrinho (1)');
      expect($('[aria-live="polite"].sr-only')!.textContent).toContain('adicionado ao carrinho');
    });

    it('evento inexistente mostra mensagem amigável', async () => {
      await harness.navigateByUrl('/eventos/nao-existe');
      expect($('h1')!.textContent).toContain('Evento não encontrado');
    });

    it('assentos comprados aparecem como ocupados', async () => {
      const event = reserve('aurora-boreal-sp');
      const seatId = TestBed.inject(CartStore).items()[0].seatId;
      TestBed.inject(OrdersStore).add({
        id: 'PED-TESTE',
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        venue: event.venue,
        city: event.city,
        buyerName: 'A B',
        buyerEmail: 'a@b.c',
        buyerCpfMasked: '***',
        paymentMethod: 'pix',
        paymentLabel: 'PIX',
        installments: 1,
        subtotal: 1,
        fee: 0,
        total: 1,
        createdAt: event.date,
        tickets: [
          { code: 'PA-1', seatId, sectorName: 'x', row: 'A', number: 1, type: 'inteira', price: 1 },
        ],
      });
      TestBed.inject(CartStore).clear();
      await harness.navigateByUrl('/eventos/aurora-boreal-sp');
      expect($(`[data-seat="${seatId}"]`)!.getAttribute('aria-disabled')).toBe('true');
    });
  });

  describe('carrinho', () => {
    it('mostra estado vazio', async () => {
      await harness.navigateByUrl('/carrinho');
      expect(root().textContent).toContain('Seu carrinho está vazio');
    });

    it('alterna meia-entrada e recalcula o total', async () => {
      reserve('aurora-boreal-sp', 2);
      await harness.navigateByUrl('/carrinho');
      const before = TestBed.inject(CartStore).totals().total;
      const select = $<HTMLSelectElement>('.cart-item select')!;
      select.value = 'meia';
      select.dispatchEvent(new Event('change'));
      await stable();
      expect(TestBed.inject(CartStore).totals().total).toBeLessThan(before);
      expect(root().textContent).toContain('Meia-entrada: apresente documento');
    });

    it('remove ingresso do carrinho', async () => {
      reserve('aurora-boreal-sp', 2);
      await harness.navigateByUrl('/carrinho');
      buttonByText(harness.fixture, 'Remover')!.click();
      await stable();
      expect($$('.cart-item')).toHaveLength(1);
    });
  });

  describe('checkout', () => {
    const fill = (id: string, value: string) => typeInto($<HTMLInputElement>(id)!, value);
    const check = (id: string) => {
      const el = $<HTMLInputElement>(id)!;
      el.checked = true;
      el.dispatchEvent(new Event('change'));
    };

    it('mostra erros de validação ao enviar vazio', async () => {
      reserve();
      await harness.navigateByUrl('/checkout');
      buttonByText(harness.fixture, 'Pagar')!.click();
      await stable();
      expect($('[role="alert"]')!.textContent).toContain('Revise os campos');
      expect($$('.field__error').length).toBeGreaterThanOrEqual(6);
      expect($('#c-cpf')!.getAttribute('aria-invalid')).toBe('true');
    });

    it('aplica máscara de CPF e rejeita dígito verificador errado', async () => {
      reserve();
      await harness.navigateByUrl('/checkout');
      fill('#c-cpf', '52998224724');
      await stable();
      expect($<HTMLInputElement>('#c-cpf')!.value).toBe('529.982.247-24');
      expect(root().textContent).toContain('CPF inválido');
    });

    it('exige declaração quando há meia-entrada', async () => {
      reserve();
      TestBed.inject(CartStore).setType(TestBed.inject(CartStore).items()[0].seatId, 'meia');
      await harness.navigateByUrl('/checkout');
      expect($('#c-meia')).toBeTruthy();
    });

    it('PIX mostra QR Code local e dispensa dados do cartão', async () => {
      reserve();
      await harness.navigateByUrl('/checkout');
      const pix = $$<HTMLInputElement>('input[type="radio"]').find((r) => r.value === 'pix')!;
      pix.click();
      await stable();
      expect($('#c-number')).toBeNull();
      expect($('app-qr-code svg[role="img"]')).toBeTruthy();
      expect(buttonByText(harness.fixture, 'Confirmar pagamento PIX')).toBeTruthy();
    });

    it('conclui a compra com cartão e abre o ingresso com QR Code', async () => {
      const event = reserve('aurora-boreal-sp', 2);
      await harness.navigateByUrl('/checkout');
      fill('#c-name', 'Maria Souza');
      fill('#c-email', 'maria@exemplo.com');
      fill('#c-cpf', '52998224725');
      fill('#c-number', '4111111111111111');
      fill('#c-holder', 'MARIA SOUZA');
      fill('#c-expiry', '1230');
      fill('#c-cvv', '123');
      check('#c-terms');
      await stable();
      expect($<HTMLInputElement>('#c-number')!.value).toBe('4111 1111 1111 1111');
      buttonByText(harness.fixture, 'Pagar')!.click();
      await settle(harness.fixture, 10);

      const orders = TestBed.inject(OrdersStore).orders();
      expect(orders).toHaveLength(1);
      expect(orders[0]).toMatchObject({ eventId: event.id, paymentLabel: 'Visa final 1111' });
      expect(TestBed.inject(CartStore).isEmpty()).toBe(true);
      expect(TestBed.inject(Router).url).toBe(`/meus-ingressos/${orders[0].id}?novo=1`);
      expect(root().textContent).toContain('Compra confirmada');
      expect($$('.ticket')).toHaveLength(2);
      expect($$('app-qr-code svg')).toHaveLength(2);
      expect(storage.getItem('palco-aberto:meus-ingressos')).toContain(orders[0].id);
    });
  });

  describe('meus ingressos', () => {
    it('mostra estado vazio sem compras', async () => {
      await harness.navigateByUrl('/meus-ingressos');
      expect(root().textContent).toContain('Você ainda não comprou ingressos');
    });

    it('lista pedidos salvos com link para os ingressos', async () => {
      const event = reserve();
      const item = TestBed.inject(CartStore).items()[0];
      TestBed.inject(OrdersStore).add({
        id: 'PED-LISTA',
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        venue: event.venue,
        city: event.city,
        buyerName: 'A B',
        buyerEmail: 'a@b.c',
        buyerCpfMasked: '***',
        paymentMethod: 'pix',
        paymentLabel: 'PIX',
        installments: 1,
        subtotal: 100,
        fee: 10,
        total: 110,
        createdAt: event.date,
        tickets: [
          {
            code: 'PA-1',
            seatId: item.seatId,
            sectorName: 'x',
            row: 'A',
            number: 1,
            type: 'inteira',
            price: 100,
          },
        ],
      });
      await harness.navigateByUrl('/meus-ingressos');
      expect(root().textContent).toContain(event.title);
      expect($('a[href="/meus-ingressos/PED-LISTA"]')).toBeTruthy();
    });
  });

  it('rota desconhecida mostra página 404', async () => {
    await harness.navigateByUrl('/rota/qualquer');
    expect($('h1')!.textContent).toContain('Página não encontrada');
  });
});
