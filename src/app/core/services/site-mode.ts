import { computed, inject, Injectable, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { Proof } from '../models/proof.interface';

/** The address of the version of the site that shows no contact details (for Upwork). */
export const CONTACT_FREE_PATH = '/portfolio';

/**
 * Which version of the page is showing. `/` is the full site. `/portfolio` is the same page with
 * every way of reaching me outside Upwork removed (email, phone, social links, CV, contact form and
 * letters that print an organisation's phone or email), because Upwork does not allow contact
 * details before a contract. That page is also kept out of search results.
 */
@Injectable({ providedIn: 'root' })
export class SiteMode {
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly path = signal(SiteMode.pathOf(this.router.url));

  readonly contactFree = computed(() => this.path() === CONTACT_FREE_PATH);

  constructor() {
    this.apply();
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.path.set(SiteMode.pathOf(event.urlAfterRedirects));
        this.apply();
      }
    });
  }

  /** The proof as it should appear on this version, or null when it must be hidden. */
  proof(proof: Proof | undefined): Proof | null {
    if (!proof) return null;
    return this.contactFree() && proof.hasContactInfo ? null : proof;
  }

  /** Several proofs at once, keeping only those that may be shown. */
  proofs(list: readonly Proof[] | undefined): readonly Proof[] {
    return (list ?? []).filter((item) => this.proof(item));
  }

  static pathOf(url: string): string {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
    return path === '' ? '/' : path;
  }

  private apply(): void {
    if (this.contactFree()) this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    else this.meta.removeTag("name='robots'");
  }
}
