import { Project, ProjectVideo } from './project.interface';

/** All demo videos of a project: `videos` if set, otherwise the single `videoUrl`. */
export function projectVideos(project: Project): readonly ProjectVideo[] {
  if (project.videos?.length) return project.videos;
  return project.videoUrl ? [{ label: 'Demo', url: project.videoUrl }] : [];
}
