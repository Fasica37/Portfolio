import { TestBed } from '@angular/core/testing';
import { ProjectModalComponent } from './project-modal';
import { PROJECTS } from '../../../core/data/projects.data';
import { projectVideos } from '../../../core/models/project.helpers';

describe('ProjectModalComponent', () => {
  async function setup(project = PROJECTS[0]) {
    await TestBed.configureTestingModule({ imports: [ProjectModalComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectModalComponent);
    fixture.componentRef.setInput('project', project);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, cmp: fixture.componentInstance };
  }

  it('is a labelled dialog showing the project details', async () => {
    const { el } = await setup();
    const dialog = el.querySelector('dialog')!;
    const title = el.querySelector('#modal-title')!;

    expect(dialog.getAttribute('aria-labelledby')).toBe('modal-title');
    expect(title.textContent).toContain(PROJECTS[0].title);
    expect(el.querySelector('button.modal__close')!.getAttribute('aria-label')).toBeTruthy();
  });

  it('shows every screenshot in the dialog when a project has screens but no video', async () => {
    const project = PROJECTS.find(
      (p) => p.screenshots && p.screenshots.length > 2 && !projectVideos(p).length,
    )!;
    const { el } = await setup(project);

    expect(el.querySelectorAll('.modal__shots img').length).toBe(project.screenshots!.length);
    expect(el.querySelector('video')).toBeNull();
  });

  it('shows the video and then the extra screens when a project has both', async () => {
    const project = PROJECTS.find(
      (p) => projectVideos(p).length && (p.screenshots?.length ?? 0) > 2,
    )!;
    const { el } = await setup(project);

    expect(el.querySelector('video')).toBeTruthy();
    // images used as video posters are not repeated in the gallery
    const posters = [project.thumbnailUrl, ...projectVideos(project).map((v) => v.poster)];
    const expected = project.screenshots!.filter((s) => !posters.includes(s)).length;
    expect(el.querySelectorAll('.modal__shots img').length).toBe(expected);
  });

  it('shows only the video when the screens are the same two the card already shows', async () => {
    const project = PROJECTS.find((p) => projectVideos(p).length && p.screenshots?.length === 2)!;
    const { el } = await setup(project);

    expect(el.querySelector('video')).toBeTruthy();
    expect(el.querySelector('.modal__shots')).toBeNull();
  });

  it('lets visitors switch between several demo videos', async () => {
    const project = PROJECTS.find((p) => projectVideos(p).length > 1)!;
    const { fixture, el } = await setup(project);
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('.modal__tab'));
    const first = el.querySelector('video')!.getAttribute('src');

    expect(tabs.length).toBe(projectVideos(project).length);
    expect(tabs[0].getAttribute('aria-pressed')).toBe('true');

    tabs[1].click();
    await fixture.whenStable();

    expect(tabs[1].getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('video')!.getAttribute('src')).not.toBe(first);
  });

  it('shows "Label:" lines as headings and "- " lines as a real list', async () => {
    const project = PROJECTS.find((p) => /\n- /.test(p.longDescription ?? ''))!;
    const { el } = await setup(project);

    expect(el.querySelectorAll('.modal__heading-label').length).toBeGreaterThan(0);
    expect(el.querySelectorAll('.modal__list li').length).toBeGreaterThan(0);
    expect(el.textContent).not.toContain('\n- ');
  });

  it('opens external store links safely', async () => {
    const { el } = await setup();
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-project-links a'));

    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute('rel')).toContain('noopener');
    }
  });

  it('emits closed when the dialog closes and unlocks page scroll on destroy', async () => {
    const { fixture, el, cmp } = await setup();
    let closed = 0;
    cmp.closed.subscribe(() => closed++);

    el.querySelector('dialog')!.dispatchEvent(new Event('close'));
    expect(closed).toBe(1);

    fixture.destroy();
    expect(document.body.style.overflow).toBe('');
  });
});
