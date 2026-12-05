import { afterNextRender, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Fades an element in the first time it scrolls into view.
 *
 * Lightweight replacement for AOS. Progressive enhancement:
 *  - Server-rendered HTML is fully visible (no JS needed to read the page).
 *  - Elements already in the viewport are left alone, so there is no flash on load.
 *  - Nothing is hidden when the user prefers reduced motion.
 *
 * Usage: `<div appReveal [revealDelay]="150">`
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective {
  /** Delay before the animation starts, in milliseconds. */
  readonly revealDelay = input(0);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const el = this.host.nativeElement;

      if (
        typeof IntersectionObserver === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        el.getBoundingClientRect().top < window.innerHeight
      ) {
        return;
      }

      el.style.setProperty('--reveal-delay', `${this.revealDelay()}ms`);
      el.classList.add('reveal');

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            el.classList.add('reveal-in');
            observer.disconnect();
          }
        },
        { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
      );

      observer.observe(el);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
