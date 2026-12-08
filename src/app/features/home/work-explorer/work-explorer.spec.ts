import { TestBed } from '@angular/core/testing';
import { WorkExplorerComponent } from './work-explorer';
import { PROJECTS } from '../../../core/data/projects.data';

describe('WorkExplorerComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [WorkExplorerComponent] }).compileComponents();
    const fixture = TestBed.createComponent(WorkExplorerComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const tabs = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.tab'));
    const visible = () =>
      Array.from(el.querySelectorAll<HTMLElement>('.panel'))
        .filter((p) => !p.hidden)
        .map((p) => p.querySelector('.panel__title')!.textContent!.trim());
    return { fixture, el, tabs, visible, cmp: fixture.componentInstance };
  }

  it('lists every project and keeps all of them in the page, showing only one', async () => {
    const { el, tabs, visible } = await setup();

    expect(tabs().length).toBe(PROJECTS.length);
    expect(el.querySelectorAll('.panel').length).toBe(PROJECTS.length);
    expect(visible()).toEqual([PROJECTS[0].title]);
    expect(tabs()[0].getAttribute('aria-current')).toBe('true');
  });

  it('shows the project you click and marks it as current', async () => {
    const { fixture, tabs, visible } = await setup();

    tabs()[3].click();
    await fixture.whenStable();

    expect(visible()).toEqual([PROJECTS[3].title]);
    expect(tabs()[3].getAttribute('aria-current')).toBe('true');
    expect(tabs()[0].getAttribute('aria-current')).toBeNull();
  });

  it('moves through the list with the arrow keys, Home and End', async () => {
    const { fixture, tabs, visible } = await setup();
    const press = async (key: string) => {
      const current = tabs().find((t) => t.getAttribute('aria-current') === 'true')!;
      current.focus();
      current.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await fixture.whenStable();
    };

    await press('ArrowDown');
    expect(visible()).toEqual([PROJECTS[1].title]);
    await press('ArrowDown');
    expect(visible()).toEqual([PROJECTS[2].title]);
    await press('ArrowUp');
    expect(visible()).toEqual([PROJECTS[1].title]);
    await press('End');
    expect(visible()).toEqual([PROJECTS[PROJECTS.length - 1].title]);
    await press('Home');
    expect(visible()).toEqual([PROJECTS[0].title]);
  });

  it('starts the "Also built" group at the first project without a full case study', async () => {
    const { el, cmp } = await setup();
    const firstOther = PROJECTS.findIndex((p) => !p.isFeatured);

    expect(cmp.firstOtherIndex()).toBe(firstOther);
    expect(el.querySelectorAll('.explorer__divider').length).toBe(1);
  });

  it('offers details only for projects that have something beyond the stage', async () => {
    const { el } = await setup();
    const buttonFor = (title: string) =>
      Array.from(el.querySelectorAll<HTMLElement>('.panel'))
        .find((p) => p.querySelector('.panel__title')!.textContent!.includes(title))!
        .querySelector('.btn');

    expect(buttonFor('ZGulit')).toBeTruthy();
    expect(buttonFor('Moogter')).toBeNull();
  });

  it('shows the full project title in the list, not a shortened one', async () => {
    const { tabs } = await setup();
    const kine = tabs().find((t) => t.textContent!.includes('Kine Tbeb'))!;

    expect(kine.querySelector('.tab__title')!.textContent!.trim()).toBe(
      'Kine Tbeb (Art for Children)',
    );
  });

  it('tells the story on the stage: the role and the app, not only a one-line summary', async () => {
    const { el } = await setup();
    const panel = Array.from(el.querySelectorAll<HTMLElement>('.panel')).find((p) =>
      p.querySelector('.panel__title')!.textContent!.includes('Kine Tbeb'),
    )!;
    const labels = Array.from(panel.querySelectorAll('.panel__label')).map((l) =>
      l.textContent!.trim(),
    );

    expect(labels).toEqual(['My Role', 'About the app']);
    expect(panel.querySelector('.panel__story p')!.textContent).toContain(
      'designed, developed and published',
    );
  });

  it('gives the compact projects their story too, without a pointless details button', async () => {
    const { el } = await setup();
    const moogter = Array.from(el.querySelectorAll<HTMLElement>('.panel')).find((p) =>
      p.querySelector('.panel__title')!.textContent!.includes('Moogter'),
    )!;

    expect(moogter.querySelector('.panel__story')!.textContent).toContain(
      'BETE-SEMAY Creative Media',
    );
    expect(moogter.querySelector('.btn')).toBeNull();
  });

  it('opens the detail dialog from the stage', async () => {
    const { fixture, el } = await setup();

    el.querySelector<HTMLButtonElement>('.panel:not([hidden]) .btn')!.click();
    await fixture.whenStable();

    expect(el.querySelector('app-project-modal')).toBeTruthy();
  });

  it('gives the lazy-loaded images of hidden projects nothing to load until they are shown', async () => {
    const { el } = await setup();
    const hidden = Array.from(el.querySelectorAll<HTMLElement>('.panel[hidden] img'));

    expect(hidden.length).toBeGreaterThan(0);
    for (const img of hidden) expect(img.getAttribute('loading')).toBe('lazy');
  });
});
