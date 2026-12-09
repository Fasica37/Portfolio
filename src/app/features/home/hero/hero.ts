import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE } from '../../../core/data/profile.data';
import { SiteMode } from '../../../core/services/site-mode';

@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="wrap hero__grid">
        <div class="hero__text">
          <p class="hero__hello">
            <span class="hero__am" lang="am">ሰላም</span>
            <span>{{ profile.title }}, {{ profile.location }}</span>
          </p>

          <h1 class="hero__title" id="hero-title">
            I build <span class="mark">Flutter apps</span> and the .NET APIs behind them.
          </h1>

          <p class="hero__lead">
            I'm Fasica. For the past 5+ years I've taken mobile products from database schema to
            store release: marketplaces, Stripe payments, live chat and GPS tracking. ZGulit has
            passed 50,000+ downloads and Kine Tbeb 10,000+.
          </p>

          <p class="hero__status">
            <span class="hero__dot" aria-hidden="true"></span>
            {{ mode.contactFree() ? 'Taking on select freelance projects' : profile.availability }}
          </p>

          <div class="hero__actions">
            @if (mode.contactFree()) {
              <a
                class="btn btn--primary"
                [href]="profile.upworkUrl"
                target="_blank"
                rel="noopener noreferrer"
                >Message me on Upwork<span class="sr-only"> (opens in a new tab)</span></a
              >
              <a class="link-arrow" href="#projects">See my work</a>
            } @else {
              <a class="btn btn--primary" href="#contact">Get in touch</a>
              <a class="link-arrow" href="#projects">See my work</a>
              <a
                class="link-arrow link-arrow--down"
                [href]="profile.cvUrl"
                [attr.download]="profile.cvFileName"
                >Download CV</a
              >
            }
          </div>
        </div>

        <figure class="portrait">
          <img
            src="assets/images/profile/portrait.webp"
            alt="Portrait of Fasica Zewdie"
            width="480"
            height="507"
            fetchpriority="high"
            decoding="async"
          />
        </figure>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        padding-block: var(--s-3) var(--s-4);
      }
      .hero__grid {
        display: grid;
        gap: var(--s-3);
        align-items: center;
      }
      .hero__hello {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 0.5rem 0.9rem;
        margin-bottom: var(--s-3);
        font-size: 0.95rem;
        color: var(--ink-2);
      }
      .hero__am {
        font-family: var(--font-ethiopic);
        font-weight: 500;
        font-size: 1.5rem;
        line-height: 1;
        color: var(--accent);
      }
      .hero__title {
        font-size: var(--fs-hero);
        line-height: 1.04;
        letter-spacing: -0.02em;
        text-wrap: balance;
        margin-bottom: var(--s-3);
        animation: hero-in 0.6s ease-out both;
      }
      .hero__lead {
        max-width: 80ch;
        text-wrap: pretty;
        font-size: var(--fs-lg);
        line-height: 1.6;
        color: var(--ink-2);
        margin-bottom: var(--s-3);
      }
      .hero__status {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        margin-bottom: var(--s-3);
        font-size: 0.95rem;
        font-weight: 500;
      }
      .hero__dot {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 50%;
        background: var(--accent);
        flex-shrink: 0;
      }
      .hero__actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--s-2) var(--s-3);
      }

      /* Portrait: a cropped print with a highlighter-yellow block offset behind it */
      .portrait {
        position: relative;
        order: -1;
        width: 100%;
        max-width: 12rem;
      }
      .portrait::before {
        content: '';
        position: absolute;
        inset: 0;
        transform: translate(0.7rem, 0.7rem);
        background: var(--mark);
      }
      .portrait img {
        position: relative;
        width: 100%;
        height: auto; /* the height attribute is only there to reserve space; let aspect-ratio crop it */
        aspect-ratio: 4 / 5;
        object-fit: cover;
        object-position: 50% 20%;
        /* The studio background is cool grey; a light warm tone helps it sit on the paper */
        filter: sepia(0.14) saturate(1.04);
        background: var(--paper-2);
        border: 1.5px solid var(--ink);
      }

      @keyframes hero-in {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
      }

      /* The header already says this on wide screens */
      @media (min-width: 72rem) {
        .hero__status {
          display: none;
        }
      }

      @media (min-width: 56rem) {
        .hero {
          padding-block: var(--s-5);
        }
        .hero__grid {
          grid-template-columns: minmax(0, 1fr) 19rem;
          gap: var(--s-4);
        }
        .portrait {
          order: 0;
          max-width: none;
          justify-self: end;
        }
        .portrait::before {
          transform: translate(1rem, 1rem);
        }
      }
    `,
  ],
})
export class HeroComponent {
  readonly profile = PROFILE;
  protected readonly mode = inject(SiteMode);
}
