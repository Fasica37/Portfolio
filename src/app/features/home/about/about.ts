import { ChangeDetectionStrategy, Component } from '@angular/core';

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
          <p class="about__lead">
            My best work sits where the app meets the server. I write the Flutter client and the
            ASP.NET Core API behind it, model the database in between, and take the result through
            Google Play and App Store review.
          </p>
          <p class="about__more">
            That has meant marketplaces in Ethiopia, Stripe payments, live chat and real-time GPS
            tracking for a ride-hailing driver app.
          </p>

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
              <dd>Top Rated, with a 100% Job Success Rate across 12+ completed contracts</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .about__lead {
        max-width: 36rem;
        margin-bottom: var(--s-3);
        font-family: var(--font-display);
        font-size: var(--fs-xl);
        line-height: 1.4;
      }
      .about__more {
        max-width: 38rem;
        margin-bottom: var(--s-4);
        color: var(--ink-2);
      }
      .facts {
        border-top: 1.5px solid var(--ink);
      }
      .facts__row {
        display: grid;
        gap: 0.2rem 2rem;
        padding-block: 1rem;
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
      @media (min-width: 40rem) {
        .facts__row {
          grid-template-columns: 9rem 1fr;
          align-items: baseline;
        }
      }
    `,
  ],
})
export class AboutComponent {}
