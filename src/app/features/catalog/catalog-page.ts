import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime } from 'rxjs';
import { CATEGORY_LABELS, EventFilters, PERIOD_LABELS } from '../../core/models/event.model';
import { EventService } from '../../core/services/event.service';
import {
  filterEvents,
  filtersToQueryParams,
  hasActiveFilters,
  parseFilters,
} from '../../core/utils/event-filters';
import { EventCard } from '../../shared/event-card';

function options<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

@Component({
  selector: 'app-catalog-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, EventCard],
  templateUrl: './catalog-page.html',
})
export class CatalogPage {
  private readonly router = inject(Router);
  private readonly events = inject(EventService);

  // Query params ligados automaticamente via withComponentInputBinding()
  readonly q = input<string | undefined>();
  readonly cidade = input<string | undefined>();
  readonly categoria = input<string | undefined>();
  readonly periodo = input<string | undefined>();
  readonly data = input<string | undefined>();

  protected readonly cities = this.events.cities;
  protected readonly categoryOptions = options(CATEGORY_LABELS);
  protected readonly periodOptions = options(PERIOD_LABELS);

  protected readonly form = inject(NonNullableFormBuilder).group({
    q: '',
    city: '',
    category: '',
    period: '',
    from: '',
  });

  readonly filters = computed<EventFilters>(() =>
    parseFilters({
      q: this.q(),
      cidade: this.cidade(),
      categoria: this.categoria(),
      periodo: this.periodo(),
      data: this.data(),
    }),
  );

  readonly results = computed(() =>
    filterEvents(this.events.events(), this.filters(), this.events.now()),
  );
  protected readonly active = computed(() => hasActiveFilters(this.filters()));

  constructor() {
    // URL -> formulário (sem emitir valueChanges para evitar laços)
    effect(() => this.form.setValue({ ...this.filters() }, { emitEvent: false }));

    // Formulário -> URL (debounce para a busca textual não poluir o histórico)
    this.form.valueChanges
      .pipe(debounceTime(250), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.applyFilters());
  }

  applyFilters(): void {
    const v = this.form.getRawValue();
    const next = parseFilters({
      q: v.q,
      cidade: v.city,
      categoria: v.category,
      periodo: v.period,
      data: v.from,
    });
    const current = this.filters();
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    void this.router.navigate(['/eventos'], {
      queryParams: filtersToQueryParams(next),
      replaceUrl: next.q !== current.q,
    });
  }

  clearFilters(): void {
    this.form.reset({ q: '', city: '', category: '', period: '', from: '' }, { emitEvent: false });
    void this.router.navigate(['/eventos']);
  }
}
