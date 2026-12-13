import { EnvironmentProviders, LOCALE_ID, Provider } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from '../app.routes';
import { APP_STORAGE, CLOCK } from '../core/services/tokens';
import { MemoryStorage } from './memory-storage';

registerLocaleData(localePt);

/** Data-base fixa dos testes: 13/12/2026 às 10h (horário local). */
export const BASE_TIME = new Date(2026, 11, 13, 10, 0, 0).getTime();

/** Relógio controlável manualmente nos testes. */
export class FakeClock {
  constructor(public time = BASE_TIME) {}
  readonly now = () => this.time;
  advance(ms: number): void {
    this.time += ms;
  }
}

export function provideTestApp(
  options: { storage?: Storage; clock?: FakeClock } = {},
): (Provider | EnvironmentProviders)[] {
  const clock = options.clock ?? new FakeClock();
  return [
    provideRouter(routes, withComponentInputBinding()),
    { provide: APP_STORAGE, useValue: options.storage ?? new MemoryStorage() },
    { provide: CLOCK, useValue: clock.now },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ];
}

export const q = <T extends Element = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
) => (fixture.nativeElement as HTMLElement).querySelector<T>(selector);

export const qa = <T extends Element = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<T>(selector));

export const text = (fixture: ComponentFixture<unknown>) =>
  ((fixture.nativeElement as HTMLElement).textContent ?? '').replace(/\s+/g, ' ');

export function buttonByText(fixture: ComponentFixture<unknown>, label: string) {
  return qa<HTMLButtonElement>(fixture, 'button').find((b) => b.textContent?.includes(label));
}

export function typeInto(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('blur'));
}

export async function settle(fixture: ComponentFixture<unknown>, ms = 0): Promise<void> {
  for (let i = 0; i < 2; i++) {
    await fixture.whenStable();
    if (ms) await new Promise((r) => setTimeout(r, ms));
  }
  fixture.detectChanges();
  await fixture.whenStable();
}
