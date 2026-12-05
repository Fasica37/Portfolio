import { Component } from '@angular/core';
import { HeroComponent } from './hero/hero';
import { AboutComponent } from './about/about';
import { ExperienceComponent } from './experience/experience';
import { WorkComponent } from './work/work';
import { SkillsEducationComponent } from './skills-education/skills-education';
import { ContactComponent } from './contact/contact';

/** The one-page site: each section is its own component. */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    AboutComponent,
    ExperienceComponent,
    WorkComponent,
    SkillsEducationComponent,
    ContactComponent,
  ],
  template: `
    <app-hero />
    <app-about />
    <app-experience />
    <app-work />
    <app-skills-education />
    <app-contact />
  `,
})
export class HomeComponent {}
