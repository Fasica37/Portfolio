import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.interface';
import { projectVideos } from '../../../core/models/project.helpers';
import { ProjectModalComponent } from '../../../shared/components/project-modal/project-modal';
import { ProjectLinksComponent } from '../../../shared/components/project-links/project-links';
import { ProjectMediaComponent } from '../../../shared/components/project-media/project-media';

/**
 * Work section as an index plus a "stage": every project is a row in the list, and the one you pick
 * is shown large next to it. On a phone the list becomes a swipeable strip of app icons.
 * All projects stay in the page HTML (only the selected one is visible), so search engines see them all.
 */
@Component({
  selector: 'app-work-explorer',
  standalone: true,
  imports: [ProjectModalComponent, ProjectLinksComponent, ProjectMediaComponent],
  templateUrl: './work-explorer.html',
  styleUrl: './work-explorer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkExplorerComponent {
  private readonly projectService = inject(ProjectService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly projects = this.projectService.projects;

  /** Where the "Also built" group starts: the first project without a full case-study block. */
  readonly firstOtherIndex = computed(() => this.projects().findIndex((p) => !p.isFeatured));

  readonly selectedId = signal(this.projectService.projects()[0]?.id ?? '');

  /** The project whose detail dialog is open, if any. */
  readonly dialogProject = signal<Project | null>(null);

  /** The button that opened the dialog, so focus can return to it. */
  private trigger: HTMLElement | null = null;

  select(id: string) {
    this.selectedId.set(id);
    // On a phone the list is a sideways strip: keep the chosen app in view.
    queueMicrotask(() => {
      const tab = this.host.nativeElement.querySelector<HTMLElement>(`.tab[data-id="${id}"]`);
      tab?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    });
  }

  /** Arrow keys, Home and End move through the list; the selection follows the focus. */
  onKeydown(event: KeyboardEvent) {
    const forward = ['ArrowDown', 'ArrowRight'];
    const backward = ['ArrowUp', 'ArrowLeft'];
    if (![...forward, ...backward, 'Home', 'End'].includes(event.key)) return;

    const tabs = Array.from(this.host.nativeElement.querySelectorAll<HTMLButtonElement>('.tab'));
    const current = tabs.indexOf(
      (event.target as HTMLElement).closest('.tab') as HTMLButtonElement,
    );
    if (current < 0) return;

    let next = current;
    if (forward.includes(event.key)) next = Math.min(tabs.length - 1, current + 1);
    else if (backward.includes(event.key)) next = Math.max(0, current - 1);
    else if (event.key === 'Home') next = 0;
    else next = tabs.length - 1;

    event.preventDefault();
    tabs[next].focus();
    this.select(tabs[next].dataset['id']!);
  }

  /** Title for the list: without a trailing "(...)" so rows stay on one line. */
  shortTitle(project: Project): string {
    return project.title.replace(/\s*\([^)]*\)\s*$/, '');
  }

  pad(position: number): string {
    return String(position).padStart(2, '0');
  }

  hasMedia(project: Project): boolean {
    return !!(project.screenshots?.length || project.thumbnailUrl);
  }

  /** Projects with nothing beyond what the stage already shows get no "details" button. */
  hasDetails(project: Project): boolean {
    return !!(
      project.longDescription ||
      project.screenshots?.length ||
      projectVideos(project).length
    );
  }

  detailsLabel(project: Project): string {
    return projectVideos(project).length ? 'Watch the demo' : 'Read the details';
  }

  openDialog(project: Project, event: Event) {
    this.trigger = event.currentTarget as HTMLElement;
    this.dialogProject.set(project);
  }

  closeDialog() {
    this.dialogProject.set(null);
    this.trigger?.focus();
    this.trigger = null;
  }
}
