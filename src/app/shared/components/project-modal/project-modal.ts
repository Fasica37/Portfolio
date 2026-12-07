import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Project } from '../../../core/models/project.interface';
import { describe, projectVideos } from '../../../core/models/project.helpers';
import { ProjectLinksComponent } from '../project-links/project-links';

/**
 * Project detail dialog built on the native <dialog> element, which provides
 * the focus trap, Escape-to-close, inert background and focus restore for free.
 */
@Component({
  selector: 'app-project-modal',
  standalone: true,
  imports: [ProjectLinksComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="modal"
      aria-labelledby="modal-title"
      (close)="closed.emit()"
      (click)="onDialogClick($event)"
    >
      <div class="modal__inner">
        <div class="modal__top">
          <div class="modal__heading">
            @if (project().icon; as icon) {
              <img class="modal__icon" [src]="icon" alt="" width="48" height="48" />
            }
            <h2 id="modal-title" class="modal__title">{{ project().title }}</h2>
          </div>
          <button
            type="button"
            class="btn modal__close"
            aria-label="Close project details"
            (click)="dialog.close()"
          >
            Close
          </button>
        </div>

        @if (currentVideo(); as video) {
          @if (videos().length > 1) {
            <div class="modal__tabs" role="group" aria-label="Choose a demo video">
              @for (v of videos(); track v.url; let i = $index) {
                <button
                  type="button"
                  class="modal__tab"
                  [attr.aria-pressed]="activeVideo() === i"
                  (click)="activeVideo.set(i)"
                >
                  {{ v.label }}
                </button>
              }
            </div>
          }
          <div class="modal__media" [style.--tile]="project().tint">
            @for (v of [video]; track v.url) {
              <video
                [src]="v.url"
                [poster]="v.poster ?? project().thumbnailUrl"
                controls
                autoplay
                playsinline
                preload="metadata"
              ></video>
            }
          </div>
        }
        @if (showGallery()) {
          <div class="modal__media modal__media--shots" [style.--tile]="project().tint">
            <div class="modal__shots">
              @for (shot of galleryShots(); track shot; let i = $index) {
                <img
                  [src]="shot"
                  [alt]="project().title + ' app screen ' + (i + 1)"
                  loading="lazy"
                  (load)="markWide($event)"
                />
              }
            </div>
          </div>
        }
        @if (showThumbnail()) {
          <div class="modal__media" [style.--tile]="project().tint">
            <img [src]="project().thumbnailUrl" alt="" />
          </div>
        }

        <ul class="stack" aria-label="Technologies used">
          @for (tech of project().techStack; track tech) {
            <li>{{ tech }}</li>
          }
        </ul>

        <div class="modal__text">
          @for (block of blocks(); track $index) {
            @if (block.kind === 'heading') {
              <h3 class="modal__heading-label">{{ block.text }}</h3>
            } @else if (block.kind === 'list') {
              <ul class="modal__list">
                @for (item of block.items; track $index) {
                  <li>{{ item }}</li>
                }
              </ul>
            } @else {
              <p>{{ block.text }}</p>
            }
          }
        </div>

        <app-project-links [project]="project()" />
      </div>
    </dialog>
  `,
  styles: [
    `
      .modal {
        width: min(46rem, calc(100% - 2rem));
        margin: auto;
        padding: 0; /* padding and scrolling live on .modal__inner so a click on the dialog itself is a backdrop click */
        overflow: hidden;
        color: var(--ink);
        background: var(--paper);
        border: 1.5px solid var(--ink);
        border-radius: var(--radius);
      }
      .modal::backdrop {
        background: rgba(27, 26, 23, 0.62);
      }
      .modal__inner {
        max-height: calc(100vh - 3rem);
        max-height: calc(100dvh - 3rem);
        padding: var(--s-4);
        overflow-y: auto;
      }
      .modal__top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--s-2);
        margin-bottom: var(--s-3);
        padding-bottom: var(--s-2);
        border-bottom: 1px solid var(--rule);
      }
      .modal__heading {
        display: flex;
        align-items: center;
        gap: 0.9rem;
      }
      .modal__icon {
        width: 3rem;
        height: 3rem;
        flex-shrink: 0;
        border-radius: 10px;
        outline: 1px solid var(--rule);
        outline-offset: -1px;
      }
      .modal__title {
        font-size: var(--fs-2xl);
      }
      .modal__close {
        padding: 0.55rem 1rem;
        flex-shrink: 0;
      }
      .modal__media {
        display: grid;
        place-items: center;
        margin-bottom: var(--s-3);
        padding: var(--s-2);
        background: color-mix(
          in srgb,
          var(--tile, var(--paper-2)) var(--tile-strength),
          var(--paper)
        );
        border: 1px solid var(--rule);
      }
      /* Phone screens sit side by side and scroll sideways if they do not fit */
      .modal__media--shots {
        place-items: stretch;
        overflow-x: auto;
      }
      .modal__shots {
        display: flex;
        align-items: center;
        gap: 1rem;
        width: max-content;
        margin-inline: auto;
      }
      .modal__shots img {
        flex-shrink: 0;
        height: min(46vh, 26rem);
        width: auto;
        border: 1px solid var(--shot-border);
        border-radius: 14px;
        background: #fff;
      }
      /* Landscape screenshots (a website) are sized by width instead */
      .modal__shots img.is-wide {
        height: auto;
        width: min(34rem, 72vw);
        border-radius: 6px;
      }
      .modal__tabs {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
      }
      .modal__tab {
        padding: 0.4rem 0.95rem;
        font-size: 0.9rem;
        font-weight: 600;
        background: transparent;
        border: 1.5px solid var(--ink);
        border-radius: var(--radius);
        cursor: pointer;
      }
      .modal__tab[aria-pressed='true'] {
        background: var(--ink);
        color: var(--paper);
      }
      .modal__media video {
        max-height: 58vh;
        width: auto;
      }
      .modal__media img {
        max-height: 40vh;
        width: auto;
      }
      .stack {
        display: flex;
        flex-wrap: wrap;
        gap: 0.2rem 1.1rem;
        margin-bottom: var(--s-3);
        font-family: var(--font-mono);
        font-size: 0.8125rem;
        color: var(--accent);
      }
      .modal__text {
        margin-bottom: var(--s-3);
        max-width: 60ch;
      }
      .modal__text p {
        margin-bottom: 0.9rem;
        white-space: pre-line; /* keeps line breaks inside a paragraph */
      }
      .modal__heading-label {
        margin: var(--s-3) 0 0.5rem;
        font-family: var(--font-body);
        font-size: 0.8125rem;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--accent);
      }
      .modal__heading-label:first-child {
        margin-top: 0;
      }
      .modal__list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 0.9rem;
      }
      .modal__list li {
        position: relative;
        padding-left: 1.3rem;
      }
      .modal__list li::before {
        content: '–';
        position: absolute;
        left: 0;
        color: var(--accent);
        font-weight: 600;
      }
      @media (max-width: 40rem) {
        .modal__inner {
          padding: var(--s-3);
        }
      }
    `,
  ],
})
export class ProjectModalComponent {
  readonly project = input.required<Project>();
  /** Emits once the dialog has closed (button, backdrop click or Escape). */
  readonly closed = output<void>();

  protected readonly videos = computed(() => projectVideos(this.project()));

  /** The long description split into headings, paragraphs and lists. */
  protected readonly blocks = computed(() => {
    const p = this.project();
    return describe(p.longDescription ?? p.description);
  });

  /** Index of the demo video being shown. */
  protected readonly activeVideo = signal(0);

  protected readonly currentVideo = computed(() => this.videos()[this.activeVideo()] ?? null);

  /** The screens for the gallery. With videos, the images used as their posters are left out. */
  protected readonly galleryShots = computed(() => {
    const p = this.project();
    const shots = p.screenshots ?? [];
    const videos = this.videos();
    if (!videos.length) return shots;
    const posters = new Set([p.thumbnailUrl, ...videos.map((v) => v.poster)]);
    return shots.filter((shot) => !posters.has(shot));
  });

  /** The gallery shows when there is no video, or when the screens add more than the card already shows. */
  protected readonly showGallery = computed(() => {
    const p = this.project();
    const count = p.screenshots?.length ?? 0;
    return this.galleryShots().length > 0 && (!this.videos().length || count > 2);
  });

  /** A single image is the fallback when there is neither a video nor screenshots. */
  protected readonly showThumbnail = computed(() => {
    const p = this.project();
    return !this.videos().length && !p.screenshots?.length && !!p.thumbnailUrl;
  });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly document = inject(DOCUMENT);
  private restoreScroll: () => void = () => {};

  constructor() {
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      // showModal is missing in some non-browser DOMs (e.g. jsdom in tests).
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
      // Lock page scroll while the dialog is open.
      const body = this.document.body;
      const previousOverflow = body.style.overflow;
      body.style.overflow = 'hidden';
      this.restoreScroll = () => (body.style.overflow = previousOverflow);

      // On a phone, start with the phone demo if there is one.
      if (
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(max-width: 47.99rem)').matches
      ) {
        const phone = this.videos().findIndex((v) => /phone|mobile/i.test(v.label));
        if (phone > 0) this.activeVideo.set(phone);
      }
    });

    inject(DestroyRef).onDestroy(() => this.restoreScroll());
  }

  /** Marks landscape images so they are sized by width, not height. */
  markWide(event: Event) {
    const img = event.target as HTMLImageElement;
    img.classList.toggle('is-wide', img.naturalWidth > img.naturalHeight);
  }

  /** A click on the dialog element itself (not its content) is a click on the backdrop. */
  onDialogClick(event: MouseEvent) {
    if (event.target === this.dialog().nativeElement) {
      this.dialog().nativeElement.close();
    }
  }
}
