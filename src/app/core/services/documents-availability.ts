import { computed, Injectable, signal } from '@angular/core';

/**
 * Whether the "Certificates on request" form is on the page. It only appears once at least one
 * private document is listed, so "request a copy" links point at it when it is there and at the
 * contact form otherwise. That way they never lead nowhere.
 */
@Injectable({ providedIn: 'root' })
export class DocumentsAvailability {
  readonly available = signal(false);
  readonly href = computed(() => (this.available() ? '#documents' : '#contact'));
}
