import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="empty card">
      <p class="empty__icon" aria-hidden="true">🎭</p>
      <h1>Página não encontrada</h1>
      <p>O endereço acessado não existe ou saiu de cartaz.</p>
      <a routerLink="/eventos" class="btn">Voltar aos eventos</a>
    </div>
  `,
})
export class NotFoundPage {}
