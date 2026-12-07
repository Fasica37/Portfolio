import { computed, inject, Injectable, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type Theme = 'light' | 'dark';

const THEME_COLOR: Record<Theme, string> = { light: '#f6f2e9', dark: '#14130f' };

/**
 * Light / dark theme. The initial choice (saved, else the system setting) is applied by a small
 * script in index.html before the first paint, as `data-theme` on <html>. This service reads
 * that after the app starts and lets the header toggle it.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<Theme>('light');
  readonly isDark = computed(() => this.theme() === 'dark');

  /** Reads the theme that index.html applied. Call once in the browser, after the first render. */
  sync() {
    this.theme.set(
      this.document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    );
  }

  toggle() {
    const next: Theme = this.isDark() ? 'light' : 'dark';
    this.document.documentElement.setAttribute('data-theme', next);
    this.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLOR[next]);
    this.theme.set(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked (private windows); the theme still changes for this visit.
    }
  }
}
