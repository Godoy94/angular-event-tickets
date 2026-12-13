import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, DestroyRef, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CartStore } from './core/services/cart.store';
import { ReservationTimer } from './shared/reservation-timer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReservationTimer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  protected readonly cart = inject(CartStore);
  protected readonly year = new Date().getFullYear();
  private firstNavigation = true;

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => {
        // Após cada navegação (exceto a primeira), o foco vai para o título da página,
        // anunciando a troca de conteúdo para leitores de tela.
        if (this.firstNavigation) {
          this.firstNavigation = false;
          return;
        }
        afterNextRender(() => this.focusMainHeading(), { injector: this.injector });
      });
  }

  focusMainHeading(): void {
    const target =
      this.document.querySelector<HTMLElement>('main h1') ??
      this.document.getElementById('conteudo');
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  skipToContent(event: Event): void {
    event.preventDefault();
    this.focusMainHeading();
  }
}
