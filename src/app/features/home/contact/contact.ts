import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PROFILE } from '../../../core/data/profile.data';

type ContactField = 'name' | 'email' | 'message';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = PROFILE;

  // EmailJS configuration. These values are public by design (EmailJS runs in the browser),
  // so restrict allowed origins and set a rate limit in the EmailJS dashboard.
  private readonly SERVICE_ID = 'service_npx03s9';
  private readonly TEMPLATE_ID = 'template_d75a2uf';
  private readonly PUBLIC_KEY = 'UfNGtywor37a9d0Xg';

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    // Honeypot: hidden from people, so only bots fill it in.
    website: [''],
  });

  readonly isSubmitting = signal(false);
  readonly submitSuccess = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly copied = signal(false);

  /** Validation message for a field, shown only once the user has interacted with it. */
  errorMessage(field: ContactField): string | null {
    const control = this.contactForm.controls[field];
    if (control.valid || !control.touched) return null;

    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Please enter a valid email address.';
    if (control.hasError('minlength')) {
      const min = control.getError('minlength').requiredLength;
      return `Please enter at least ${min} characters.`;
    }
    if (control.hasError('maxlength')) {
      const max = control.getError('maxlength').requiredLength;
      return `Please keep this under ${max} characters.`;
    }
    return 'Please check this field.';
  }

  async onSubmit() {
    if (this.isSubmitting()) return;

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const { name, email, message, website } = this.contactForm.getRawValue();

    // A bot filled the honeypot: pretend it worked and send nothing.
    if (website) {
      this.showSuccess();
      return;
    }

    this.submitError.set(null);
    this.isSubmitting.set(true);

    try {
      // Loaded on demand so visitors who never send a message never download it.
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        this.SERVICE_ID,
        this.TEMPLATE_ID,
        { from_name: name, from_email: email, message },
        this.PUBLIC_KEY,
      );
      this.showSuccess();
    } catch (error: unknown) {
      console.error('EmailJS error:', error);
      this.submitError.set(
        `Sorry, your message could not be sent. Please try again, or email me at ${this.profile.email}.`,
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }

  /** Copies the email address to the clipboard. Silently does nothing if the browser refuses. */
  async copyEmail() {
    try {
      await navigator.clipboard.writeText(this.profile.email);
    } catch {
      return;
    }
    this.copied.set(true);
    const timer = setTimeout(() => this.copied.set(false), 2000);
    this.destroyRef.onDestroy(() => clearTimeout(timer));
  }

  private showSuccess() {
    this.contactForm.reset();
    this.submitSuccess.set(true);
    const timer = setTimeout(() => this.submitSuccess.set(false), 8000);
    this.destroyRef.onDestroy(() => clearTimeout(timer));
  }
}
