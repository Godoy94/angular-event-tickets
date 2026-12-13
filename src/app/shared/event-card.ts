import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, TicketEvent } from '../core/models/event.model';
import { BrlPipe } from './brl.pipe';

@Component({
  selector: 'app-event-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, BrlPipe],
  template: `
    <article class="event-card">
      <div class="event-card__poster" [style.background]="event().accent" aria-hidden="true">
        <span>{{ event().poster }}</span>
      </div>
      <div class="event-card__body">
        <p class="event-card__meta">
          <span class="chip">{{ category() }}</span>
          <span>{{ event().city }}</span>
        </p>
        <h2 class="event-card__title">
          <a [routerLink]="['/eventos', event().id]" class="stretched-link">{{ event().title }}</a>
        </h2>
        <p class="event-card__info">
          <time class="date-cap" [attr.datetime]="event().date">{{
            event().date | date: "EEE, dd 'de' MMM · HH:mm"
          }}</time>
          <span>{{ event().venue }}</span>
        </p>
        <p class="event-card__price">
          A partir de <strong>{{ minPrice() | brl }}</strong>
        </p>
      </div>
    </article>
  `,
})
export class EventCard {
  readonly event = input.required<TicketEvent>();
  protected readonly category = computed(() => CATEGORY_LABELS[this.event().category]);
  protected readonly minPrice = computed(() =>
    Math.min(...this.event().sectors.map((s) => s.price)),
  );
}
