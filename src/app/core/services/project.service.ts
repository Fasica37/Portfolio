import { computed, Injectable, signal } from '@angular/core';
import { PROJECTS } from '../data/projects.data';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  // Signal so the data source can later be swapped for an API (Firebase, Supabase, ...)
  // without touching any component.
  private readonly projectsState = signal([...PROJECTS]);

  /** Read-only access to every project. */
  readonly projects = this.projectsState.asReadonly();

  /** Projects shown as full cards with an image and a detail dialog. */
  readonly featured = computed(() => this.projectsState().filter((p) => p.isFeatured));

  /** Everything else, shown in the compact "More work" grid. */
  readonly more = computed(() => this.projectsState().filter((p) => !p.isFeatured));
}
