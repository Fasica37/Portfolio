import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

function stubStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  });
  return store;
}

describe('ThemeService', () => {
  beforeEach(() => {
    stubStorage();
    document.documentElement.removeAttribute('data-theme');
    document.head.insertAdjacentHTML('beforeend', '<meta name="theme-color" content="#f6f2e9">');
  });
  afterEach(() => {
    document.querySelector('meta[name="theme-color"]')?.remove();
    vi.unstubAllGlobals();
  });

  it('reads the theme that index.html applied', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const service = TestBed.inject(ThemeService);
    service.sync();

    expect(service.isDark()).toBe(true);
  });

  it('toggles, saves the choice and updates the browser theme colour', () => {
    const service = TestBed.inject(ThemeService);
    service.sync();
    expect(service.isDark()).toBe(false);

    service.toggle();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')!.getAttribute('content')).toBe(
      '#14130f',
    );

    service.toggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
