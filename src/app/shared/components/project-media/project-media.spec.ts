import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { ProjectMediaComponent } from './project-media';
import { PROJECTS } from '../../../core/data/projects.data';
import { Project } from '../../../core/models/project.interface';

@Component({
  imports: [ProjectMediaComponent],
  template: `<app-project-media [project]="project" />`,
})
class Host {
  project!: Project;
}

describe('ProjectMediaComponent', () => {
  async function render(project: Project) {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.project = project;
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows at most two screenshots for a project with screens', async () => {
    const project = PROJECTS.find((p) => (p.screenshots?.length ?? 0) > 2)!;
    const el = await render(project);

    expect(el.querySelectorAll('.work__shots img').length).toBe(2);
  });

  it('shows no screenshots for a project without any', async () => {
    const project = PROJECTS.find((p) => !p.screenshots?.length)!;
    const el = await render(project);

    expect(el.querySelectorAll('.work__shots img').length).toBe(0);
  });
});
