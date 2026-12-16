import { effect, Injectable, signal } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';
const key = 'greymind.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly preference = signal<ThemePreference>(this.readPreference());

  constructor() {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const preference = this.preference();
      document.documentElement.dataset['theme'] =
        preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    };
    effect(apply);
    media.addEventListener('change', apply);
  }

  setPreference(preference: ThemePreference): void {
    this.preference.set(preference);
    localStorage.setItem(key, preference);
  }

  private readPreference(): ThemePreference {
    const value = localStorage.getItem(key);
    return value === 'light' || value === 'dark' ? value : 'system';
  }
}
