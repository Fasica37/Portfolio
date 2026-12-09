import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE } from '../../../core/data/profile.data';
import { SiteMode } from '../../../core/services/site-mode';

@Component({
  selector: 'app-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="site-footer">
      <div class="wrap site-footer__inner">
        <div>
          <p class="name">{{ profile.name }}</p>
          <p class="muted">{{ profile.title }}, {{ profile.location }}</p>
          <p class="muted">© {{ year }}</p>
        </div>

        <nav class="cols" aria-label="Footer">
          @if (!mode.contactFree()) {
            <ul>
              <li><a class="link" [href]="'mailto:' + profile.email">Email</a></li>
              <li>
                <a class="link" [href]="profile.cvUrl" [attr.download]="profile.cvFileName">CV</a>
              </li>
            </ul>
          }
          <ul>
            @if (!mode.contactFree()) {
              <li>
                <a
                  class="link"
                  href="https://www.linkedin.com/in/fasicaz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  >LinkedIn</a
                >
              </li>
              <li>
                <a
                  class="link"
                  href="https://github.com/Fasica37"
                  target="_blank"
                  rel="noopener noreferrer"
                  >GitHub</a
                >
              </li>
            }
            <li>
              <a
                class="link"
                href="https://www.upwork.com/freelancers/~01a0d5c26fa1e7b168"
                target="_blank"
                rel="noopener noreferrer"
                >Upwork</a
              >
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  `,
  styles: [
    `
      .site-footer {
        padding-block: var(--s-4);
        border-top: 1px solid var(--ink);
      }
      .site-footer__inner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: var(--s-4);
      }
      .name {
        font-family: var(--font-display);
        font-size: 1.3rem;
        margin-bottom: 0.4rem;
      }
      .muted {
        color: var(--ink-2);
        font-size: 0.95rem;
      }
      .cols {
        display: flex;
        flex-wrap: wrap;
        gap: 0 var(--s-3);
      }
      .cols ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0 var(--s-3);
        font-size: 0.97rem;
      }
      .cols a {
        display: inline-block;
        padding-block: 0.5rem;
      }
    `,
  ],
})
export class FooterComponent {
  readonly profile = PROFILE;
  protected readonly mode = inject(SiteMode);
  readonly year = new Date().getFullYear();
}
