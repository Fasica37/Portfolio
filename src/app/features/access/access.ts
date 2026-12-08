import { DatePipe } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { PROFILE } from '../../core/data/profile.data';
import { ApiClient } from '../../core/services/api-client';
import { kindOf, swapExtension } from '../../core/utils/file-kinds';
import { formatBytes, saveBlob } from '../../core/utils/zip-download';

interface SharedDoc {
  id: string;
  title: string;
  description: string;
  filename: string;
  size: number;
}

/** What someone sees when they open the private link they were sent. */
@Component({
  selector: 'app-access',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="access" id="main">
      <div class="wrap access__inner">
        @switch (state()) {
          @case ('loading') {
            <p class="muted" role="status">Opening your link…</p>
          }
          @case ('invalid') {
            <p class="eyebrow">Private documents</p>
            <h1 class="access__title">This link doesn't work</h1>
            <p class="lead">
              It may have expired, or it was withdrawn. If you still need the documents, ask for a
              new link at
              <a class="link" [href]="'mailto:' + profile.email">{{ profile.email }}</a>.
            </p>
          }
          @case ('ready') {
            <p class="eyebrow">Private documents</p>
            <h1 class="access__title">Hello, {{ name() }}</h1>
            <p class="lead">
              Here are the documents you asked for. This link works until
              {{ expiresAt() | date: 'd MMMM y' }}. Please don't share it.
            </p>
            <ul class="docs">
              @for (doc of documents(); track doc.id) {
                <li class="doc">
                  <div>
                    <p class="doc__title">{{ doc.title }}</p>
                    @if (doc.description) {
                      <p class="muted">{{ doc.description }}</p>
                    }
                    <p class="muted">{{ doc.filename }} · {{ formatBytes(doc.size) }}</p>
                  </div>
                  <div class="doc__actions">
                    @if (canPreview(doc)) {
                      <a class="btn" [href]="url(doc, true)" target="_blank" rel="noopener">View</a>
                    }
                    <a
                      class="btn btn--primary"
                      [href]="url(doc, false)"
                      [attr.download]="doc.filename"
                      >Download</a
                    >
                    @if (isImage(doc)) {
                      <button
                        type="button"
                        class="btn"
                        [disabled]="busyId() === doc.id"
                        (click)="downloadPdf(doc)"
                      >
                        {{ busyId() === doc.id ? 'Making PDF…' : 'Download as PDF' }}
                      </button>
                    }
                  </div>
                </li>
              } @empty {
                <li class="muted">The documents on this link are no longer available.</li>
              }
            </ul>
            @if (error()) {
              <p class="error" role="alert">{{ error() }}</p>
            }
          }
        }
      </div>
    </main>
  `,
  styles: [
    `
      .access {
        padding-block: var(--s-5) var(--s-6);
        min-height: 60vh;
      }
      .access__inner {
        max-width: 46rem;
      }
      .access__title {
        margin-bottom: var(--s-2);
        font-size: var(--fs-3xl);
      }
      .lead {
        margin-bottom: var(--s-3);
        font-size: var(--fs-lg);
      }
      .muted {
        color: var(--ink-2);
        font-size: 0.95rem;
      }
      .docs {
        border-top: 1.5px solid var(--ink);
      }
      .doc {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--s-1) var(--s-3);
        padding-block: var(--s-2);
        border-bottom: 1px solid var(--rule);
      }
      .doc__title {
        font-family: var(--font-display);
        font-size: var(--fs-lg);
      }
      .error {
        margin-top: var(--s-2);
        font-weight: 500;
        color: var(--error);
      }
      .doc__actions {
        display: flex;
        gap: 0.5rem;
      }
    `,
  ],
})
export class AccessComponent {
  private readonly api = inject(ApiClient);
  private readonly token = inject(ActivatedRoute).snapshot.paramMap.get('token') ?? '';

  readonly state = signal<'loading' | 'ready' | 'invalid'>('loading');
  readonly name = signal('');
  readonly expiresAt = signal('');
  readonly documents = signal<SharedDoc[]>([]);
  readonly busyId = signal('');
  readonly error = signal('');
  readonly profile = PROFILE;
  protected readonly formatBytes = formatBytes;

  constructor() {
    inject(Title).setTitle('Private documents | Fasica Zewdie');
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
    afterNextRender(async () => {
      try {
        const result = await this.api.get<{
          name: string;
          expiresAt: string;
          documents: SharedDoc[];
        }>(`/access/${encodeURIComponent(this.token)}`);
        this.name.set(result.name);
        this.expiresAt.set(result.expiresAt);
        this.documents.set(result.documents);
        this.state.set('ready');
      } catch {
        this.state.set('invalid');
      }
    });
  }

  url(doc: SharedDoc, inline: boolean): string {
    return `/api/access/${encodeURIComponent(this.token)}/documents/${doc.id}${inline ? '?inline=1' : ''}`;
  }

  canPreview(doc: SharedDoc): boolean {
    return /\.(pdf|png|jpe?g|webp)$/i.test(doc.filename);
  }

  isImage(doc: SharedDoc): boolean {
    return kindOf(doc.filename) === 'image';
  }

  /** Some people ask for a PDF rather than a picture, so a scan can be downloaded as one. */
  async downloadPdf(doc: SharedDoc): Promise<void> {
    this.busyId.set(doc.id);
    this.error.set('');
    try {
      const response = await fetch(this.url(doc, false));
      if (!response.ok) throw new Error('The file could not be loaded.');
      const { buildPdf, DEFAULT_PDF_OPTIONS } = await import('../../core/utils/pdf-builder');
      const bytes = await buildPdf([{ name: doc.filename, blob: await response.blob() }], {
        ...DEFAULT_PDF_OPTIONS,
        title: doc.title,
      });
      saveBlob(
        new Blob([bytes as BlobPart], { type: 'application/pdf' }),
        swapExtension(doc.filename, 'pdf'),
      );
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not make the PDF.');
    } finally {
      this.busyId.set('');
    }
  }
}
