import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../../../core/data/profile.data';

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
          <ul>
            <li><a class="link" [href]="'mailto:' + profile.email">Email</a></li>
            <li><a class="link" [href]="profile.cvUrl" [attr.download]="profile.cvFileName">CV</a></li>
          </ul>
          <ul>
            <li>
              <a class="link" href="https://www.linkedin.com/in/fasicaz/" target="_blank" rel="noopener noreferrer"
                >LinkedIn</a
              >
            </li>
            <li>
              <a class="link" href="https://github.com/Fasica37" target="_blank" rel="noopener noreferrer"
                >GitHub</a
              >
            </li>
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
        padding-block: var(--s-5);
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
        gap: var(--s-5);
      }
      .cols ul {
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        font-size: 0.97rem;
      }
    `,
  ],
})
export class FooterComponent {
  readonly profile = PROFILE;
  readonly year = new Date().getFullYear();
}
