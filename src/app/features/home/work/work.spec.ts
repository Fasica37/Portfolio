import { TestBed } from '@angular/core/testing';
import { WorkComponent } from './work';
import { PROJECTS } from '../../../core/data/projects.data';
import { projectVideos } from '../../../core/models/project.helpers';

describe('WorkComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [WorkComponent] }).compileComponents();
    const fixture = TestBed.createComponent(WorkComponent);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, cmp: fixture.componentInstance };
  }

  const featured = PROJECTS.filter((p) => p.isFeatured);
  const more = PROJECTS.filter((p) => !p.isFeatured);

  it('renders every project exactly once: case studies first, then the index', async () => {
    const { el } = await setup();

    expect(el.querySelectorAll('li.work').length).toBe(featured.length);
    expect(el.querySelectorAll('li.index__row').length).toBe(more.length);
  });

  it('shows real screenshots where a project has them, and the logo otherwise', async () => {
    const { el } = await setup();
    const withShots = featured.filter((p) => p.screenshots?.length).length;

    expect(el.querySelectorAll('.work__shots').length).toBe(withShots);
    expect(el.querySelectorAll('.work__logo').length).toBe(featured.length - withShots);
  });

  it('never puts more than two phone screens on a card', async () => {
    const { el } = await setup();

    for (const tile of Array.from(el.querySelectorAll('.work__shots'))) {
      expect(tile.querySelectorAll('img').length).toBeLessThanOrEqual(2);
    }
  });

  it('arranges a website and a phone as a collage for apps that also run on the web', async () => {
    const { el } = await setup();
    const collages = featured.filter((p) => p.screensLayout === 'desktop-phone').length;

    expect(collages).toBeGreaterThan(0);
    expect(el.querySelectorAll('.work__shots--collage').length).toBe(collages);
  });

  it('shows the app icon beside the title only where a project has one', async () => {
    const { el } = await setup();

    expect(el.querySelectorAll('.work__icon').length).toBe(featured.filter((p) => p.icon).length);
  });

  it('shows the headline number only for projects that have one', async () => {
    const { el } = await setup();

    expect(el.querySelectorAll('.work__metric').length).toBe(
      featured.filter((p) => p.metric).length,
    );
    expect(el.querySelector('.work__metric')!.textContent).toContain('50,000+');
  });

  it('opens a project from its button and closes it again', async () => {
    const { fixture, el, cmp } = await setup();

    el.querySelector<HTMLButtonElement>('li.work .btn')!.click();
    await fixture.whenStable();
    expect(cmp.selected()?.id).toBe(featured[0].id);
    expect(el.querySelector('app-project-modal')).toBeTruthy();

    cmp.close();
    await fixture.whenStable();
    expect(el.querySelector('app-project-modal')).toBeNull();
  });

  it('labels the button "Watch the demo" only for projects with a video', async () => {
    const { el } = await setup();
    const labels = Array.from(el.querySelectorAll('li.work .btn')).map((b) =>
      b.textContent!.trim(),
    );

    expect(labels.filter((l) => l === 'Watch the demo').length).toBe(
      featured.filter((p) => projectVideos(p).length).length,
    );
  });

  it('links featured projects to their stores and live web apps, and opens every external link safely', async () => {
    const { el } = await setup();
    const card = Array.from(el.querySelectorAll('li.work')).find((c) =>
      c.textContent?.includes('BKA Conference'),
    )!;
    const hrefs = Array.from(card.querySelectorAll('a')).map((a) => a.getAttribute('href'));

    expect(hrefs).toContain('https://bka-app-2f3bc.web.app/');
    expect(hrefs.some((h) => h?.includes('play.google.com'))).toBe(true);
    for (const a of Array.from(el.querySelectorAll('a[target="_blank"]'))) {
      expect(a.getAttribute('rel')).toContain('noopener');
    }
  });
});
