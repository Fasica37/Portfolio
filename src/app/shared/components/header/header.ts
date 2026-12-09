import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  computed,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { PROFILE } from '../../../core/data/profile.data';
import { CONTACT_FREE_PATH, SiteMode } from '../../../core/services/site-mode';
import { ThemeService } from '../../../core/services/theme.service';

interface NavLink {
  id: string;
  label: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly profile = PROFILE;
  protected readonly themeService = inject(ThemeService);
  protected readonly mode = inject(SiteMode);

  readonly links: readonly NavLink[] = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Work' },
    { id: 'skills', label: 'Skills' },
    { id: 'contact', label: 'Contact' },
  ];

  /** The contact-free page has no Contact section, so no Contact link. */
  protected readonly visibleLinks = computed(() =>
    this.mode.contactFree() ? this.links.filter((link) => link.id !== 'contact') : this.links,
  );

  private readonly router = inject(Router);

  /** On the home page the section links are plain "#about"; elsewhere (e.g. /admin) they go back home first. */
  readonly onHome = signal(this.isHome(this.router.url));

  /** Whether the mobile menu is open. */
  readonly menuOpen = signal(false);

  /** Id of the section currently crossing the middle of the viewport. */
  readonly active = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe((event) => this.onHome.set(this.isHome(event.urlAfterRedirects)));

    afterNextRender(() => {
      this.themeService.sync();

      if (typeof IntersectionObserver === 'undefined') return;

      // A thin band just above the vertical middle of the screen decides the active section.
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = entry.target.id;
            if (entry.isIntersecting) this.active.set(id);
            else if (this.active() === id) this.active.set('');
          }
        },
        { rootMargin: '-45% 0px -54% 0px' },
      );

      for (const link of this.links) {
        const section = document.getElementById(link.id);
        if (section) observer.observe(section);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private isHome(url: string): boolean {
    const path = SiteMode.pathOf(url);
    return path === '/' || path === CONTACT_FREE_PATH;
  }

  /** Link target for a section: `#about` on the home page, `/#about` from anywhere else. */
  sectionHref(id: string): string {
    return `${this.onHome() ? '' : '/'}#${id}`;
  }

  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  toggleTheme() {
    this.themeService.toggle();
  }
}
