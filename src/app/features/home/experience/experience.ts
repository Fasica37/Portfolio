import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EXPERIENCE } from '../../../core/data/experience.data';
import { Experience } from '../../../core/models/experience.interface';

@Component({
  selector: 'app-experience',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section" id="experience" aria-labelledby="experience-title">
      <div class="wrap split">
        <header class="split__side">
          <p class="eyebrow">Experience</p>
          <h2 class="section-title" id="experience-title">Where I've worked</h2>
          <p class="side-note">
            From intern to lead engineer, plus freelance and contract work for international
            clients.
          </p>
        </header>

        <ol class="jobs">
          @for (job of jobs; track job.company + job.period) {
            <li class="job">
              <p class="job__period">
                @if (isCurrent(job)) {
                  <span class="job__now" aria-hidden="true"></span>
                  <span class="sr-only">Current role. </span>
                }
                {{ job.period }}
              </p>

              <div class="job__main">
                <h3 class="job__role">{{ job.role }}</h3>
                <p class="job__company">
                  <strong>{{ job.company }}</strong> · {{ job.type }}
                </p>

                <ul class="job__points">
                  @for (point of job.highlights; track point) {
                    <li>{{ point }}</li>
                  }
                </ul>

                @if (job.proof; as proof) {
                  <p class="job__proof">
                    <a
                      class="link-arrow link-arrow--ext"
                      [href]="proof.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      >{{ proof.label }}</a
                    >
                  </p>
                }
              </div>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  styles: [
    `
      .side-note {
        margin-top: var(--s-2);
        max-width: 16rem;
        font-size: 0.95rem;
        color: var(--ink-2);
      }
      .jobs {
        border-top: 1.5px solid var(--ink);
      }
      .job {
        display: grid;
        gap: var(--s-1) var(--s-4);
        padding-block: var(--s-3) var(--s-4);
        border-bottom: 1px solid var(--rule);
      }
      .job__period {
        display: flex;
        align-items: center;
        align-self: start;
        gap: 0.5rem;
        font-family: var(--font-mono);
        font-size: 0.8125rem;
        color: var(--ink-2);
      }
      .job__now {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 50%;
        background: var(--accent);
        flex-shrink: 0;
      }
      .job__role {
        font-size: var(--fs-xl);
        line-height: 1.2;
        text-wrap: balance;
      }
      .job__company {
        margin: 0.35rem 0 var(--s-2);
        color: var(--ink-2);
      }
      .job__company strong {
        color: var(--accent);
        font-weight: 600;
      }
      .job__points {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        max-width: 40rem;
      }
      .job__points li {
        position: relative;
        padding-left: 1.3rem;
      }
      .job__points li::before {
        content: '–';
        position: absolute;
        left: 0;
        color: var(--accent);
        font-weight: 600;
      }
      .job__proof {
        margin-top: var(--s-2);
        font-size: 0.95rem;
      }
      @media (min-width: 48rem) {
        .job {
          grid-template-columns: 10.5rem minmax(0, 1fr);
        }
        .job__period {
          padding-top: 0.55rem;
        }
      }
    `,
  ],
})
export class ExperienceComponent {
  readonly jobs = EXPERIENCE;

  isCurrent(job: Experience): boolean {
    return job.period.includes('Present');
  }
}
