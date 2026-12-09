import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DocumentsAvailability } from '../../../core/services/documents-availability';
import { SiteMode } from '../../../core/services/site-mode';
import {
  ACHIEVEMENTS,
  EDUCATION,
  LANGUAGES,
  SKILL_GROUPS,
  SPECIALTIES,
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
          <p class="legend">In bold: what I specialize in.</p>
        </header>

        <div class="skills">
          @for (group of skillGroups; track group.title) {
            <section class="skills__group">
              <h3>{{ group.title }}</h3>
              <ul>
                @for (skill of group.skills; track skill) {
                  <li [class.core]="isCore(skill)">{{ skill }}</li>
                }
              </ul>
            </section>
          }
        </div>

        <div class="cols">
          <div>
            <h3 class="cols__title">Education</h3>
            <div class="edu">
              <img
                class="logo logo--lg"
                [src]="education.logo"
                alt=""
                width="64"
                height="64"
                loading="lazy"
              />
              <div>
                <p class="degree">{{ education.degree }}</p>
                <p class="muted">{{ education.school }}</p>
                <p class="meta">Graduated {{ education.graduated }} · CGPA {{ education.cgpa }}</p>
                @if (!mode.contactFree()) {
                  <p class="proof">
                    <a class="link-arrow" [href]="documents.href()">{{ education.requestLabel }}</a>
                  </p>
                }
              </div>
            </div>

            <h3 class="cols__title">Recognition</h3>
            <ul class="points">
              @for (item of achievements; track item.text) {
                <li [class.has-logos]="item.logos">
                  @for (logo of item.logos ?? []; track logo) {
                    <img class="logo" [src]="logo" alt="" width="36" height="36" loading="lazy" />
                  }
                  <span>
                    {{ item.text }}
                    @if (mode.proof(item.proof); as proof) {
                      <a
                        class="link-arrow link-arrow--ext proof-inline"
                        [href]="proof.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        >{{ proof.label }}</a
                      >
                    }
                  </span>
                </li>
              }
            </ul>
          </div>

          <div>
            <h3 class="cols__title">Languages</h3>
            <ul class="langs" aria-label="Languages">
              @for (language of languages; track language.name) {
                <li>
                  <strong>{{ language.name }}</strong>
                  <span class="muted">{{ language.level }}</span>
                  @if (mode.proof(language.proof); as proof) {
                    <a
                      class="link-arrow link-arrow--ext proof-inline"
                      [href]="proof.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      >{{ proof.label }}</a
                    >
                  } @else if (language.requestLabel && !mode.contactFree()) {
                    <a class="link-arrow proof-inline" [href]="documents.href()">{{
                      language.requestLabel
                    }}</a>
                  }
                </li>
              }
            </ul>

            <h3 class="cols__title">Volunteering</h3>
            <ul class="points points--plain">
              @for (item of volunteering; track item.text) {
                <li>
                  <span class="muted">{{ item.text }}</span>
                  @if (mode.proof(item.proof); as proof) {
                    <a
                      class="link-arrow link-arrow--ext proof-inline"
                      [href]="proof.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      >{{ proof.label }}</a
                    >
                  }
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .head {
        margin-bottom: var(--s-3);
        max-width: 30rem;
      }
      .legend {
        margin-top: var(--s-1);
        font-size: 0.95rem;
        color: var(--ink-2);
      }
      .core {
        font-weight: 600;
      }
      .skills {
        display: grid;
        gap: var(--s-3) var(--s-4);
        grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
        margin-bottom: var(--s-4);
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
      /* Narrow screens: two short columns instead of one long list */
      @media (max-width: 47.99rem) {
        .skills__group ul {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.3rem 1rem;
        }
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
        text-wrap: pretty;
      }
      .points li {
        position: relative;
        padding-left: 1.3rem;
      }
      .points a {
        display: inline-block;
        padding-block: 0.2rem;
      }
      .points li.has-logos {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding-left: 0;
      }
      .points li.has-logos::before {
        content: none;
      }
      .points li.has-logos .logo + span {
        margin-left: 0.25rem;
      }
      .logo {
        flex-shrink: 0;
        width: 2.25rem;
        height: 2.25rem;
        object-fit: contain;
        background: #fff;
        border: 1px solid var(--rule);
        border-radius: 8px;
        padding: 2px;
      }
      .logo--lg {
        width: 4rem;
        height: 4rem;
        border-radius: 12px;
      }
      .edu {
        display: flex;
        align-items: center;
        gap: 1rem;
      }
      .proof {
        margin-top: 0.35rem;
        font-size: 0.95rem;
      }
      .proof-inline {
        display: inline-flex;
        margin-left: 0.6rem;
        font-size: 0.92rem;
        white-space: nowrap;
      }
      .points--plain li {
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
          gap: var(--s-4);
        }
      }
    `,
  ],
})
export class SkillsEducationComponent {
  readonly skillGroups = SKILL_GROUPS;
  readonly education = EDUCATION;
  readonly achievements = ACHIEVEMENTS;
  protected readonly documents = inject(DocumentsAvailability);
  protected readonly mode = inject(SiteMode);
  readonly languages = LANGUAGES;
  readonly volunteering = VOLUNTEERING;

  isCore(skill: string): boolean {
    return SPECIALTIES.includes(skill);
  }
}
