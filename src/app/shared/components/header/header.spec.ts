import { TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header';

describe('HeaderComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [HeaderComponent] }).compileComponents();
    const fixture = TestBed.createComponent(HeaderComponent);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('toggles the mobile menu and keeps aria-expanded in sync', async () => {
    const { fixture, el } = await setup();
    const toggle = el.querySelector<HTMLButtonElement>('.menu-toggle')!;
    const nav = el.querySelector('#site-nav')!;

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('is-open')).toBe(false);

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(nav.classList.contains('is-open')).toBe(true);

    // Escape closes the menu
    el.querySelector('header')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(nav.classList.contains('is-open')).toBe(false);
  });

  it('links to the page sections, in page order, plus the CV download', async () => {
    const { el } = await setup();
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('#site-nav a')).map((a) =>
      a.getAttribute('href'),
    );

    expect(hrefs).toEqual([
      '#about',
      '#experience',
      '#projects',
      '#skills',
      '#contact',
      'assets/Fasica-Zewdie-CV.pdf',
    ]);
    expect(el.querySelector('a[download]')).toBeTruthy();
  });

  it('marks the section in view as the current link', async () => {
    const { fixture, el } = await setup();
    fixture.componentInstance.active.set('experience');
    await fixture.whenStable();

    const current = el.querySelectorAll('#site-nav a[aria-current="true"]');
    expect(current.length).toBe(1);
    expect(current[0].textContent).toContain('Experience');
  });
});
