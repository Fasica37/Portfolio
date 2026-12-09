import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EXPERIENCE } from '../../../core/data/experience.data';
import { Experience } from '../../../core/models/experience.interface';
import { SiteMode } from '../../../core/services/site-mode';

@Component({
  selector: 'app-experience',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section" id="experience" aria-labelledby="experience-title">
      <div class="wrap split">
        <header class="split__side split__side--row">
          <div>
            <p class="eyebrow">Experience</p>
            <h2 class="section-title" id="experience-title">Where I've worked</h2>
          </div>
          <p class="side-note">
            From intern to lead engineer, plus freelance and contract work for international
            clients.
          </p>
        </header>

        <ol class="jobs">
          @for (job of jobs; track job.company + job.period) {
            <li class="job">
              <div class="job__side">
                @if (job.logo; as logo) {
                  <img
                    class="job__logo"
                    [src]="logo"
                    alt=""
                    width="84"
                    height="84"
                    loading="lazy"
                  />
                } @else {
                  <span class="job__logo job__logo--letters" aria-hidden="true">{{
                    initials(job)
                  }}</span>
                }
                <p class="job__period">
                  @if (isCurrent(job)) {
                    <span class="job__now" aria-hidden="true"></span>
                    <span class="sr-only">Current role. </span>
                  }
                  {{ job.period }}
                </p>
              </div>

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

                @if (mode.proofs(job.proofs).length) {
                  <ul class="job__proofs" aria-label="Evidence">
                    @for (proof of mode.proofs(job.proofs); track proof.url) {
                      <li class="job__proof">
                        <a
                          class="link-arrow link-arrow--ext"
                          [href]="proof.url"
                          target="_blank"
                          rel="noopener noreferrer"
                          >{{ proof.label }}</a
                        >
                      </li>
                    }
                  </ul>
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
        max-width: 24rem;
        font-size: 0.95rem;
        color: var(--ink-2);
      }
      .jobs {
        border-top: 1.5px solid var(--ink);
      }
      .job {
        display: grid;
        gap: 0.75rem var(--s-3);
        padding-block: 1.25rem;
        border-bottom: 1px solid var(--rule);
      }
      /* Phones: logo and dates share one row above the text */
      .job__side {
        display: flex;
        align-items: center;
        gap: 0.9rem;
      }
      .job__logo {
        flex-shrink: 0;
        width: 3.5rem;
        height: 3.5rem;
        object-fit: contain;
        background: #fff;
        border: 1px solid var(--rule);
        border-radius: 12px;
      }
      .job__logo--letters {
        display: grid;
        place-items: center;
        font-family: var(--font-display);
        font-size: 1.3rem;
        color: var(--accent);
        background: var(--paper-2);
      }
      .job__period {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-family: var(--font-mono);
        font-size: 0.8125rem;
        color: var(--ink-2);
        white-space: nowrap;
      }
      .job__now {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 50%;
        background: var(--accent);
        flex-shrink: 0;
      }
      .job__role {
        font-size: clamp(1.25rem, 1.05rem + 0.8vw, 1.6rem);
        line-height: 1.2;
        text-wrap: balance;
      }
      .job__company {
        margin: 0.2rem 0 0.75rem;
        color: var(--ink-2);
      }
      .job__company strong {
        color: var(--accent);
        font-weight: 600;
      }
      .job__points {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        max-width: 115ch;
      }
      .job__points li {
        text-wrap: pretty;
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
      .job__proofs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem 1.5rem;
        margin-top: var(--s-1);
      }
      .job__proof {
        font-size: 0.95rem;
      }
      /* Desktop: the logo sits right under the dates, in the column that used to be empty */
      @media (min-width: 48rem) {
        .job {
          grid-template-columns: 10rem minmax(0, 1fr);
        }
        /* Dates stay at the top; the logo is centred in the space that remains */
        .job__side {
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .job__logo {
          order: 2;
          margin-block: auto;
          width: 5.5rem;
          height: 5.5rem;
          border-radius: 14px;
        }
        .job__logo--letters {
          font-size: 1.6rem;
        }
        .job__period {
          padding-top: 0.2rem;
        }
      }
    `,
  ],
})
export class ExperienceComponent {
  readonly jobs = EXPERIENCE;
  protected readonly mode = inject(SiteMode);

  /** Two letters for the placeholder tile when a company has no logo. */
  initials(job: Experience): string {
    return job.company
      .split(/[\s-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }

  isCurrent(job: Experience): boolean {
    return job.period.includes('Present');
  }
}
