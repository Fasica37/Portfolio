import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Project } from '../../../core/models/project.interface';

/** Plain-text links to a project's stores and live web app. Renders nothing if it has none. */
@Component({
  selector: 'app-project-links',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hasLinks()) {
      <ul class="links" [attr.aria-label]="project().title + ' links'">
        @if (project().playStoreUrl) {
          <li>
            <a
              class="link-arrow link-arrow--ext"
              [href]="project().playStoreUrl"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="project().title + ' on Google Play (opens in a new tab)'"
              >Google Play</a
            >
          </li>
        }
        @if (project().appStoreUrl) {
          <li>
            <a
              class="link-arrow link-arrow--ext"
              [href]="project().appStoreUrl"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="project().title + ' on the App Store (opens in a new tab)'"
              >App Store</a
            >
          </li>
        }
        @if (project().webUrl) {
          <li>
            <a
              class="link-arrow link-arrow--ext"
              [href]="project().webUrl"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="project().title + ' live web app (opens in a new tab)'"
              >Live web app</a
            >
          </li>
        }
        @if (project().proof; as proof) {
          <li>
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
  `,
  styles: [
    `
      .links {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem 1.4rem;
        font-size: 0.95rem;
      }
    `,
  ],
})
export class ProjectLinksComponent {
  readonly project = input.required<Project>();

  readonly hasLinks = computed(() => {
    const p = this.project();
    return !!(p.playStoreUrl || p.appStoreUrl || p.webUrl || p.proof);
  });
}
