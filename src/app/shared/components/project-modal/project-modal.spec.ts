import { TestBed } from '@angular/core/testing';
import { ProjectModalComponent } from './project-modal';
import { PROJECTS } from '../../../core/data/projects.data';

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
    const project = PROJECTS.find((p) => p.screenshots && p.screenshots.length > 2 && !p.videoUrl)!;
    const { el } = await setup(project);

    expect(el.querySelectorAll('.modal__shots img').length).toBe(project.screenshots!.length);
    expect(el.querySelector('video')).toBeNull();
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
