import { TestBed } from '@angular/core/testing';
import { HomeComponent } from './home';

describe('HomeComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [HomeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    return { el: fixture.nativeElement as HTMLElement };
  }

  it('renders every section the navigation points to', async () => {
    const { el } = await setup();

    for (const id of ['about', 'experience', 'projects', 'skills', 'contact']) {
      expect(el.querySelector(`section#${id}`), id).toBeTruthy();
    }
  });

  it('shows the work as an index with a stage by default', async () => {
    const { el } = await setup();

    expect(el.querySelector('app-work-explorer')).toBeTruthy();
    expect(el.querySelector('app-work')).toBeNull();
  });

  it('has exactly one h1 that says what the site is about', async () => {
    const { el } = await setup();
    const headings = el.querySelectorAll('h1');

    expect(headings.length).toBe(1);
    expect(headings[0].textContent).toContain('Flutter apps');
    expect(headings[0].textContent).toContain('.NET APIs');
  });

  it('offers the CV download and a direct email link', async () => {
    const { el } = await setup();
    const cv = el.querySelector<HTMLAnchorElement>('.hero__actions a[download]')!;

    expect(cv.getAttribute('href')).toBe('assets/documents/fasica-zewdie-cv.pdf');
    expect(el.querySelector('a[href^="mailto:"]')).toBeTruthy();
  });

  it('shows the real portrait with alt text and a reserved size', async () => {
    const { el } = await setup();
    const portrait = el.querySelector<HTMLImageElement>('.portrait img')!;

    expect(portrait.getAttribute('alt')).toContain('Fasica Zewdie');
    expect(portrait.getAttribute('width')).toBeTruthy();
    expect(portrait.getAttribute('height')).toBeTruthy();
  });
});
