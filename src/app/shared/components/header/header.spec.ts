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
      'assets/documents/fasica-zewdie-cv.pdf',
    ]);
    expect(el.querySelector('a[download]')).toBeTruthy();
  });

  it('shows that you are open to roles and links it to the contact section', async () => {
    const { el } = await setup();
    const status = el.querySelector<HTMLAnchorElement>('a.status')!;

    expect(status.textContent).toContain('Open to senior roles and relocation');
    expect(status.getAttribute('href')).toBe('#contact');
  });

  it('has a theme toggle that names the theme it switches to', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
    document.documentElement.removeAttribute('data-theme');
    const { fixture, el } = await setup();
    const button = el.querySelector<HTMLButtonElement>('.theme-toggle')!;

    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    button.click();
    await fixture.whenStable();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
    expect(button.textContent!.trim()).toBe('Light');
    document.documentElement.removeAttribute('data-theme');
    vi.unstubAllGlobals();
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

describe('HeaderComponent section links away from the home page', () => {
  it('points back to the home page when the current page is not the home page', async () => {
    await TestBed.configureTestingModule({ imports: [HeaderComponent] }).compileComponents();
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentInstance.onHome.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    const hrefs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('#site-nav a'),
    ).map((a) => a.getAttribute('href'));

    expect(hrefs.slice(0, 5)).toEqual([
      '/#about',
      '/#experience',
      '/#projects',
      '/#skills',
      '/#contact',
    ]);
  });
});
