import { TestBed } from '@angular/core/testing';
import { Project } from '../../../core/models/project.interface';
import { ProjectLinksComponent } from './project-links';

describe('ProjectLinksComponent', () => {
  async function render(project: Partial<Project>) {
    await TestBed.configureTestingModule({ imports: [ProjectLinksComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectLinksComponent);
    fixture.componentRef.setInput('project', {
      id: 'x',
      title: 'Demo',
      description: '',
      techStack: [],
      isFeatured: false,
      ...project,
    });
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders nothing for a project without links or proof', async () => {
    expect((await render({})).querySelector('ul')).toBeNull();
  });

  it('shows the certificate next to the store links', async () => {
    const el = await render({
      playStoreUrl: 'https://play.google.com/x',
      proof: {
        label: 'Certificate from the client',
        url: 'assets/images/proof/kine-tbeb-certificate.webp',
      },
    });
    const links = Array.from(el.querySelectorAll('a')).map((a) => a.textContent!.trim());
    expect(links).toEqual(['Google Play', 'Certificate from the client']);
    expect(el.querySelectorAll('a')[1].getAttribute('rel')).toContain('noopener');
  });

  it('shows a certificate even when there are no store links', async () => {
    const el = await render({
      proof: { label: 'Certificate', url: 'assets/images/proof/kine-tbeb-certificate.webp' },
    });
    expect(el.querySelectorAll('a')).toHaveLength(1);
  });
});
