import { Component } from '@angular/core';
import { HeroComponent } from './hero/hero';
import { AboutComponent } from './about/about';
import { ExperienceComponent } from './experience/experience';
import { WorkComponent } from './work/work';
import { WorkExplorerComponent } from './work-explorer/work-explorer';
import { SkillsEducationComponent } from './skills-education/skills-education';
import { ContactComponent } from './contact/contact';
import { DocumentsComponent } from './documents/documents';

/** The one-page site: each section is its own component. */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    AboutComponent,
    ExperienceComponent,
    WorkComponent,
    WorkExplorerComponent,
    SkillsEducationComponent,
    DocumentsComponent,
    ContactComponent,
  ],
  template: `
    <app-hero />
    <app-about />
    <app-experience />
    @if (workLayout === 'explorer') {
      <app-work-explorer />
    } @else {
      <app-work />
    }
    <app-skills-education />
    <app-documents />
    <app-contact />
  `,
})
export class HomeComponent {
  /**
   * How the Work section is laid out:
   *  - 'explorer': an index of every project with the chosen one shown large beside it
   *  - 'stack': every featured project as a full block, one after another
   */
  readonly workLayout: 'explorer' | 'stack' = 'explorer';
}
