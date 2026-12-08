import { Project, ProjectVideo } from './project.interface';

/** All demo videos of a project: `videos` if set, otherwise the single `videoUrl`. */
export function projectVideos(project: Project): readonly ProjectVideo[] {
  if (project.videos?.length) return project.videos;
  return project.videoUrl ? [{ label: 'Demo', url: project.videoUrl }] : [];
}

export type DescriptionBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] };

/**
 * Turns a plain-text description into blocks for the dialog.
 * - A short line ending in ":" at the start of a paragraph becomes a heading ("My Role:").
 * - Lines starting with "- " become a list.
 * - Everything else stays a paragraph.
 */
export function describe(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];

  for (const chunk of text.split(/\n{2,}/)) {
    const lines = chunk
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (!lines.length) continue;

    if (lines[0].endsWith(':') && lines[0].length <= 40) {
      blocks.push({ kind: 'heading', text: lines.shift()!.slice(0, -1) });
    }

    let paragraph: string[] = [];
    let list: string[] = [];
    const flushParagraph = () => {
      if (paragraph.length) blocks.push({ kind: 'paragraph', text: paragraph.join('\n') });
      paragraph = [];
    };
    const flushList = () => {
      if (list.length) blocks.push({ kind: 'list', items: list });
      list = [];
    };

    for (const line of lines) {
      if (line.startsWith('- ')) {
        flushParagraph();
        list.push(line.slice(2));
      } else {
        flushList();
        paragraph.push(line);
      }
    }
    flushParagraph();
    flushList();
  }

  return blocks;
}

export interface DescriptionExcerpt {
  /** The heading above the paragraph, e.g. "My Role". */
  label?: string;
  text: string;
}

/**
 * The first paragraphs of the long description, each with the heading above it, so the project
 * stage can show the real story without opening the dialog. Bullet lists are left for the dialog.
 */
export function excerpt(project: Project, maxParagraphs = 2): DescriptionExcerpt[] {
  const out: DescriptionExcerpt[] = [];
  let label: string | undefined;
  for (const block of describe(project.longDescription ?? '')) {
    if (block.kind === 'heading') {
      label = block.text;
    } else if (block.kind === 'paragraph') {
      out.push({ label, text: block.text });
      label = undefined;
      if (out.length >= maxParagraphs) break;
    } else {
      label = undefined; // a heading that belongs to a list is not a label for the next paragraph
    }
  }
  return out;
}

/** True when the dialog has something the stage does not already show (a list or more paragraphs). */
export function hasMoreText(project: Project, shownParagraphs = 2): boolean {
  const blocks = describe(project.longDescription ?? '');
  const paragraphs = blocks.filter((b) => b.kind === 'paragraph').length;
  return blocks.some((b) => b.kind === 'list') || paragraphs > shownParagraphs;
}
