import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Project } from '../../../core/models/project.interface';

/**
 * The image tile of a project: phone screens (or a website with a phone on top of it) on a tinted
 * background. The tint is mixed into the page colour so it sits well in the light and dark theme.
 * Set `--media-ratio` on the host to change the tile's shape (default 4 / 3).
 */
@Component({
  selector: 'app-project-media',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="work__media"
      [class.work__media--cover]="project().fit === 'cover'"
      [style.--tile]="project().tint"
    >
      @if (project().screenshots?.length) {
        <div
          class="work__shots"
          [class.work__shots--collage]="project().screensLayout === 'desktop-phone'"
        >
          @for (shot of shots(); track shot; let i = $index) {
            <img
              [src]="shot"
              [alt]="project().title + ' app screen ' + (i + 1)"
              loading="lazy"
              decoding="async"
            />
          }
        </div>
      } @else if (project().thumbnailUrl) {
        <img
          class="work__logo"
          [src]="project().thumbnailUrl"
          alt=""
          width="240"
          height="240"
          loading="lazy"
          decoding="async"
        />
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      /* The tile takes the tint from the project data (--tile), mixed into the page colour. */
      .work__media {
        position: relative;
        aspect-ratio: var(--media-ratio, 4 / 3);
        display: grid;
        place-items: center;
        overflow: hidden;
        background: color-mix(
          in srgb,
          var(--tile, var(--paper-2)) var(--tile-strength),
          var(--paper)
        );
        border: 1px solid var(--rule);
      }

      .work__logo {
        height: 80%;
        width: auto;
        max-width: 80%;
        aspect-ratio: 1;
        object-fit: contain;
      }

      .work__media--cover .work__logo {
        height: 100%;
        width: 100%;
        max-width: none;
        object-fit: cover;
      }

      /* Two phone screens, the second one dropped a little so they read as a pair */
      .work__shots {
        position: absolute;
        inset: 8% 0;
        display: flex;
        justify-content: center;
        gap: 1rem;
      }

      .work__shots img {
        height: 100%;
        width: auto;
        border: 1px solid var(--shot-border);
        border-radius: 14px;
        background: #fff;
      }

      .work__shots img:nth-child(2) {
        transform: translateY(1.75rem);
      }

      /* A website screenshot with a phone screen overlapping its lower right corner */
      .work__shots--collage {
        display: block;
      }

      .work__shots--collage img {
        position: absolute;
      }

      .work__shots--collage img:first-child {
        left: 6%;
        top: 0;
        width: 76%;
        height: auto;
        border-radius: 6px;
      }

      .work__shots--collage img:nth-child(2) {
        right: 7%;
        bottom: 0;
        height: 80%;
        transform: none;
        border-width: 1.5px;
      }
    `,
  ],
})
export class ProjectMediaComponent {
  readonly project = input.required<Project>();

  /** The tile has room for two screens; the detail dialog shows them all. */
  protected readonly shots = computed(() => (this.project().screenshots ?? []).slice(0, 2));
}
