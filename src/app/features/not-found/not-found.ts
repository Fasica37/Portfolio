import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-not-found',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap not-found">
      <p class="eyebrow">Error 404</p>
      <h1>This page doesn't exist.</h1>
      <p class="lead">
        The link may be old, or mistyped. Everything I want you to see is on the home page.
      </p>
      <a class="btn btn--primary" href="/">Back to the home page</a>
    </section>
  `,
  styles: [
    `
      .not-found {
        min-height: 70vh;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        gap: var(--s-2);
        padding-block: var(--s-6);
      }
      h1 {
        font-size: var(--fs-hero);
        max-width: 14ch;
      }
      .lead {
        max-width: 36rem;
        color: var(--ink-2);
        font-size: var(--fs-lg);
        margin-bottom: var(--s-2);
      }
    `,
  ],
})
export class NotFoundComponent {}
