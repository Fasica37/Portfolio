import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.interface';
import { projectVideos } from '../../../core/models/project.helpers';
import { ProjectModalComponent } from '../../../shared/components/project-modal/project-modal';
import { ProjectLinksComponent } from '../../../shared/components/project-links/project-links';
import { RevealDirective } from '../../../shared/directives/reveal';

@Component({
  selector: 'app-work',
  standalone: true,
  imports: [ProjectModalComponent, ProjectLinksComponent, RevealDirective],
  templateUrl: './work.html',
  styleUrl: './work.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkComponent {
  private readonly projectService = inject(ProjectService);

  readonly featured = this.projectService.featured;
  readonly more = this.projectService.more;

  /** The project whose detail dialog is open, if any. */
  readonly selected = signal<Project | null>(null);

  /** The button that opened the dialog, so focus can return to it (Safari does not focus buttons on click). */
  private trigger: HTMLElement | null = null;

  open(project: Project, event: Event) {
    this.trigger = event.currentTarget as HTMLElement;
    this.selected.set(project);
  }

  close() {
    this.selected.set(null);
    this.trigger?.focus();
    this.trigger = null;
  }

  /** The card tile has room for two phone screens; the dialog shows them all. */
  cardShots(project: Project): string[] {
    return (project.screenshots ?? []).slice(0, 2);
  }

  /** Label for the button that opens the dialog. */
  detailsLabel(project: Project): string {
    return projectVideos(project).length ? 'Watch the demo' : 'Read the details';
  }
}
