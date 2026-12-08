import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../../../core/data/profile.data';

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section" id="about" aria-labelledby="about-title">
      <div class="wrap split">
        <header class="split__side">
          <p class="eyebrow">About</p>
          <h2 class="section-title" id="about-title">How I work</h2>
        </header>

        <div class="about__body">
          <div class="about__text">
            <p class="about__lead">
              My best work sits where the app meets the server. I write the Flutter client and the
              ASP.NET Core API behind it, model the database in between, and take the result through
              Google Play and App Store review.
            </p>
            <p class="about__more">
              That has meant marketplaces in Ethiopia, Stripe payments, live chat and real-time GPS
              tracking for a ride-hailing driver app.
            </p>
          </div>

          <dl class="facts">
            <div class="facts__row">
              <dt>Path</dt>
              <dd>
                Started at Ethio Clicks as a third-year intern in 2021 and lead engineer there
                today; freelancing on Upwork since 2022
              </dd>
            </div>
            <div class="facts__row">
              <dt>Leading</dt>
              <dd>
                Tech lead on international client projects at Prophecius Technologies; mentor to
                junior developers and interns at Ethio Clicks
              </dd>
            </div>
            <div class="facts__row">
              <dt>On Upwork</dt>
              <dd>
                Top Rated, with a 100% Job Success score across 12 jobs and 1,300+ hours.
                <a class="link" [href]="profile.upworkUrl" target="_blank" rel="noopener noreferrer"
                  >See my profile<span class="sr-only"> (opens in a new tab)</span></a
                >
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .about__body {
        display: grid;
        gap: var(--s-3) var(--s-5);
        align-items: start;
      }
      .about__lead {
        max-width: 40rem;
        margin-bottom: var(--s-2);
        font-family: var(--font-display);
        font-size: clamp(1.3rem, 1.1rem + 0.9vw, 1.65rem);
        line-height: 1.4;
        text-wrap: pretty;
      }
      .about__more {
        max-width: 40rem;
        color: var(--ink-2);
      }
      .facts {
        border-top: 1.5px solid var(--ink);
      }
      .facts__row {
        display: grid;
        gap: 0.2rem 2rem;
        padding-block: 0.8rem;
        border-bottom: 1px solid var(--rule);
      }
      dt {
        font-size: 0.8125rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--ink-2);
      }
      dd {
        font-weight: 500;
      }
      @media (min-width: 56rem) {
        .about__body {
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class AboutComponent {
  readonly profile = PROFILE;
}
