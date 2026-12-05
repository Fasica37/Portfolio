import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ACHIEVEMENTS,
  EDUCATION,
  LANGUAGES,
  SKILL_GROUPS,
  VOLUNTEERING,
} from '../../../core/data/profile.data';

@Component({
  selector: 'app-skills-education',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section" id="skills" aria-labelledby="skills-title">
      <div class="wrap">
        <header class="head">
          <p class="eyebrow">Skills &amp; education</p>
          <h2 class="section-title" id="skills-title">What I work with, and where I learned it</h2>
        </header>

        <div class="skills">
          @for (group of skillGroups; track group.title) {
            <section class="skills__group">
              <h3>{{ group.title }}</h3>
              <ul>
                @for (skill of group.skills; track skill) {
                  <li>{{ skill }}</li>
                }
              </ul>
            </section>
          }
        </div>

        <div class="cols">
          <div>
            <h3 class="cols__title">Education</h3>
            <p class="degree">{{ education.degree }}</p>
            <p class="muted">{{ education.school }}</p>
            <p class="meta">Graduated {{ education.graduated }} · CGPA {{ education.cgpa }}</p>

            <h3 class="cols__title">Recognition</h3>
            <ul class="points">
              @for (item of achievements; track item.text) {
                <li>
                  @if (item.url) {
                    <a class="link" [href]="item.url" target="_blank" rel="noopener noreferrer">{{
                      item.text
                    }}</a>
                  } @else {
                    {{ item.text }}
                  }
                </li>
              }
            </ul>
          </div>

          <div>
            <h3 class="cols__title">Languages</h3>
            <ul class="langs" aria-label="Languages">
              @for (language of languages; track language.name) {
                <li>
                  <strong>{{ language.name }}</strong> <span class="muted">{{ language.level }}</span>
                </li>
              }
            </ul>

            <h3 class="cols__title">Volunteering</h3>
            <p class="muted">{{ volunteering }}</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .head {
        margin-bottom: var(--s-4);
        max-width: 30rem;
      }
      .skills {
        display: grid;
        gap: var(--s-3) var(--s-4);
        grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
        margin-bottom: var(--s-5);
      }
      .skills__group {
        padding-top: var(--s-2);
        border-top: 1.5px solid var(--ink);
      }
      .skills__group h3 {
        margin-bottom: 0.75rem;
        font-size: 1.15rem;
      }
      .skills__group ul {
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
      }
      .cols {
        display: grid;
        gap: var(--s-4);
      }
      .cols__title {
        margin: var(--s-3) 0 0.75rem;
        font-size: 1.15rem;
      }
      .cols > div > .cols__title:first-child {
        margin-top: 0;
      }
      .degree {
        font-family: var(--font-display);
        font-size: var(--fs-lg);
        line-height: 1.3;
      }
      .muted {
        color: var(--ink-2);
      }
      .meta {
        margin-top: 0.35rem;
        font-family: var(--font-mono);
        font-size: 0.8125rem;
        color: var(--ink-2);
      }
      .points {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        max-width: 34rem;
      }
      .points li {
        position: relative;
        padding-left: 1.3rem;
      }
      .points li::before {
        content: '–';
        position: absolute;
        left: 0;
        color: var(--accent);
        font-weight: 600;
      }
      .langs {
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
      }
      .langs .muted {
        margin-left: 0.4rem;
      }
      @media (min-width: 48rem) {
        .cols {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: var(--s-5);
        }
      }
    `,
  ],
})
export class SkillsEducationComponent {
  readonly skillGroups = SKILL_GROUPS;
  readonly education = EDUCATION;
  readonly achievements = ACHIEVEMENTS;
  readonly languages = LANGUAGES;
  readonly volunteering = VOLUNTEERING;
}
