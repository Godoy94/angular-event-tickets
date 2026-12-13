import { InjectionToken } from '@angular/core';

/** Abstração do Storage para facilitar testes e ambientes sem localStorage. */
export const APP_STORAGE = new InjectionToken<Storage | null>('APP_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
      return null;
    }
  },
});

/** Relógio injetável (ms desde epoch) para tornar countdown e datas testáveis. */
export const CLOCK = new InjectionToken<() => number>('CLOCK', {
  providedIn: 'root',
  factory: () => () => Date.now(),
});

export function readJson<T>(storage: Storage | null, key: string, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(storage: Storage | null, key: string, value: unknown): void {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage cheio ou indisponível: segue apenas em memória.
  }
}
