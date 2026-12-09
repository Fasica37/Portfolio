import { afterNextRender, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EMAILJS } from '../../../core/config/emailjs';
import { ApiClient } from '../../../core/services/api-client';
import { DocumentsAvailability } from '../../../core/services/documents-availability';
import { SiteMode } from '../../../core/services/site-mode';

interface PublicDoc {
  id: string;
  title: string;
  description: string;
}

/**
 * "Documents on request": certificates and other personal documents are kept private.
 * A visitor asks, the owner approves in /admin, and they get a personal link that expires.
 * The section only appears once at least one document is listed.
 */
@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (documents().length && !mode.contactFree()) {
      <section class="section" id="documents" aria-labelledby="documents-title">
        <div class="wrap split">
          <header class="split__side split__side--row">
            <div>
              <p class="eyebrow">Documents</p>
              <h2 class="section-title" id="documents-title">Certificates on request</h2>
            </div>
            <p class="note">
              These are kept private. Choose what you need and I'll send you a personal link that
              expires after a while.
            </p>
          </header>

          @if (sent()) {
            <div class="success" role="status">
              <p class="success__title">Request sent.</p>
              <p>Thank you. I'll review it and reply to the email address you gave me.</p>
            </div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()" class="grid" novalidate>
              <fieldset class="docs">
                <legend>What would you like to see?</legend>
                @for (doc of documents(); track doc.id) {
                  <label class="doc">
                    <input
                      type="checkbox"
                      [checked]="chosen().has(doc.id)"
                      (change)="toggle(doc.id)"
                    />
                    <span>
                      <strong>{{ doc.title }}</strong>
                      @if (doc.description) {
                        <span class="doc__desc">{{ doc.description }}</span>
                      }
                    </span>
                  </label>
                }
                @if (showChoiceError()) {
                  <p class="field-error" role="alert">Please choose at least one document.</p>
                }
              </fieldset>

              <div class="fields">
                <div class="row">
                  <label for="req-name">Your name</label>
                  <input
                    id="req-name"
                    type="text"
                    formControlName="name"
                    autocomplete="name"
                    maxlength="100"
                  />
                </div>
                <div class="row">
                  <label for="req-email">Email</label>
                  <input
                    id="req-email"
                    type="email"
                    formControlName="email"
                    autocomplete="email"
                    maxlength="254"
                  />
                </div>
                <div class="row">
                  <label for="req-org">Company (optional)</label>
                  <input
                    id="req-org"
                    type="text"
                    formControlName="organisation"
                    autocomplete="organization"
                    maxlength="120"
                  />
                </div>
                <div class="row">
                  <label for="req-msg">A note (optional)</label>
                  <textarea
                    id="req-msg"
                    formControlName="message"
                    rows="3"
                    maxlength="1000"
                  ></textarea>
                </div>
                <div class="hp" aria-hidden="true">
                  <label for="req-site">Leave this field empty</label>
                  <input
                    id="req-site"
                    type="text"
                    formControlName="website"
                    tabindex="-1"
                    autocomplete="off"
                  />
                </div>
                @if (error()) {
                  <p class="field-error" role="alert">{{ error() }}</p>
                }
                <button
                  type="submit"
                  class="btn btn--primary"
                  [disabled]="busy()"
                  [attr.aria-busy]="busy()"
                >
                  {{ busy() ? 'Sending…' : 'Request access' }}
                </button>
              </div>
            </form>
          }
        </div>
      </section>
    }
  `,
  styles: [
    `
      .note {
        max-width: 26rem;
        font-size: 0.95rem;
        color: var(--ink-2);
      }
      .grid {
        display: grid;
        gap: var(--s-3) var(--s-5);
        align-items: start;
        padding-top: var(--s-2);
        border-top: 1.5px solid var(--ink);
      }
      @media (min-width: 56rem) {
        .grid {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        }
      }
      fieldset {
        padding: 0;
        border: 0;
      }
      legend {
        margin-bottom: 0.6rem;
        font-family: var(--font-display);
        font-size: var(--fs-lg);
      }
      .doc {
        display: flex;
        gap: 0.75rem;
        padding-block: 0.65rem;
        border-bottom: 1px solid var(--rule);
        cursor: pointer;
      }
      .doc input {
        flex-shrink: 0;
        width: 1.15rem;
        height: 1.15rem;
        margin-top: 0.25rem;
        accent-color: var(--accent);
      }
      .doc__desc {
        display: block;
        font-size: 0.92rem;
        color: var(--ink-2);
      }
      .row {
        margin-bottom: var(--s-2);
      }
      label {
        display: block;
        margin-bottom: 0.35rem;
        font-size: 0.95rem;
        font-weight: 600;
      }
      .doc label,
      .doc {
        font-weight: 400;
        font-size: inherit;
      }
      input[type='text'],
      input[type='email'],
      textarea {
        width: 100%;
        padding: 0.7rem 0.85rem;
        background: var(--paper-2);
        border: 1.5px solid var(--ink);
        border-radius: var(--radius);
      }
      input:focus,
      textarea:focus {
        background: var(--field-focus);
      }
      textarea {
        resize: vertical;
      }
      .field-error {
        margin-bottom: var(--s-1);
        font-weight: 500;
        color: var(--error);
      }
      .success {
        max-width: 36rem;
        padding: var(--s-3);
        border: 1.5px solid var(--accent);
      }
      .success__title {
        margin-bottom: 0.25rem;
        font-family: var(--font-display);
        font-size: var(--fs-lg);
        color: var(--accent);
      }
      .hp {
        position: absolute;
        left: -10000px;
        width: 1px;
        height: 1px;
        overflow: hidden;
      }
    `,
  ],
})
export class DocumentsComponent {
  private readonly api = inject(ApiClient);
  private readonly fb = inject(FormBuilder);
  private readonly availability = inject(DocumentsAvailability);
  protected readonly mode = inject(SiteMode);

  readonly documents = signal<PublicDoc[]>([]);
  readonly chosen = signal<Set<string>>(new Set());
  readonly showChoiceError = signal(false);
  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    organisation: [''],
    message: [''],
    website: [''],
  });

  constructor() {
    // Browser only: the page is prerendered, and the list comes from the live API.
    afterNextRender(async () => {
      try {
        const result = await this.api.get<{ documents: PublicDoc[] }>('/public/documents');
        this.documents.set(result.documents);
        this.availability.available.set(result.documents.length > 0);
      } catch {
        // No API or no documents yet: the section simply does not appear.
      }
    });
  }

  toggle(id: string): void {
    const next = new Set(this.chosen());
    if (!next.delete(id)) next.add(id);
    this.chosen.set(next);
    this.showChoiceError.set(false);
  }

  async submit(): Promise<void> {
    if (this.busy()) return;
    this.error.set('');
    const noChoice = this.chosen().size === 0;
    this.showChoiceError.set(noChoice);
    if (this.form.invalid || noChoice) {
      this.form.markAllAsTouched();
      if (this.form.invalid) this.error.set('Please enter your name and a valid email address.');
      return;
    }

    this.busy.set(true);
    const value = this.form.getRawValue();
    const documentIds = [...this.chosen()];
    try {
      await this.api.post('/public/requests', { ...value, documentIds });
      this.sent.set(true);
      void this.notifyOwner(value, documentIds);
    } catch (error) {
      this.error.set(
        error instanceof Error ? error.message : 'Something went wrong. Please try again.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  /** A heads-up email, using the same EmailJS setup as the contact form. The request is already saved. */
  private async notifyOwner(
    value: { name: string; email: string; organisation: string; message: string; website: string },
    ids: string[],
  ): Promise<void> {
    if (value.website) return;
    try {
      const titles = this.documents()
        .filter((d) => ids.includes(d.id))
        .map((d) => d.title)
        .join(', ');
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        {
          from_name: value.name,
          from_email: value.email,
          message: `DOCUMENT REQUEST\n\nDocuments: ${titles}\nCompany: ${value.organisation || '-'}\n\n${value.message || '(no note)'}\n\nReview it in /admin.`,
        },
        EMAILJS.publicKey,
      );
    } catch {
      // The request is stored either way; it is waiting in the admin page.
    }
  }
}
