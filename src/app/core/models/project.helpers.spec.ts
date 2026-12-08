import { describe as describeText, excerpt, hasMoreText, projectVideos } from './project.helpers';
import { PROJECTS } from '../data/projects.data';

describe('describe()', () => {
  it('turns "Label:" lines into headings and "- " lines into lists', () => {
    const blocks = describeText('My Role:\nI built it.\n\nKey Highlights:\n- One\n- Two');

    expect(blocks).toEqual([
      { kind: 'heading', text: 'My Role' },
      { kind: 'paragraph', text: 'I built it.' },
      { kind: 'heading', text: 'Key Highlights' },
      { kind: 'list', items: ['One', 'Two'] },
    ]);
  });

  it('keeps a plain paragraph as one block', () => {
    expect(describeText('Just a sentence.')).toEqual([
      { kind: 'paragraph', text: 'Just a sentence.' },
    ]);
  });

  it('does not treat a long line ending in a colon as a heading', () => {
    const long = 'This is a long sentence that happens to end with a colon right here:';
    expect(describeText(long)[0].kind).toBe('paragraph');
  });

  it('parses every real project description without losing text', () => {
    for (const p of PROJECTS) {
      const text = p.longDescription ?? p.description;
      const blocks = describeText(text);
      const words = blocks
        .flatMap((b) => (b.kind === 'list' ? b.items : [b.text]))
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length;
      const original = text
        .replace(/^- /gm, '')
        .replace(/:\s*$/gm, '')
        .split(/\s+/)
        .filter(Boolean).length;

      expect(words, p.id).toBe(original);
    }
  });
});

describe('projectVideos()', () => {
  it('returns the single videoUrl as one demo', () => {
    expect(projectVideos({ videoUrl: 'a.mp4' } as never)).toEqual([
      { label: 'Demo', url: 'a.mp4' },
    ]);
  });
});

describe('excerpt()', () => {
  const project = (longDescription?: string) => ({ longDescription }) as never;

  it('returns the first two paragraphs with the heading above each', () => {
    const text =
      'My Role:\nI built it.\n\nAbout the app:\nIt does things.\n\nMore:\nA third paragraph.';
    expect(excerpt(project(text))).toEqual([
      { label: 'My Role', text: 'I built it.' },
      { label: 'About the app', text: 'It does things.' },
    ]);
  });

  it('skips bullet lists and does not give their heading to the next paragraph', () => {
    const text = 'Key Highlights:\n- One\n- Two\n\nAbout the app:\nThe story.';
    expect(excerpt(project(text))).toEqual([{ label: 'About the app', text: 'The story.' }]);
  });

  it('works for a description without headings, and for none at all', () => {
    expect(excerpt(project('Just a paragraph.'))).toEqual([
      { label: undefined, text: 'Just a paragraph.' },
    ]);
    expect(excerpt(project(undefined))).toEqual([]);
  });

  it('keeps the whole paragraph, never cutting it short', () => {
    const long = 'word '.repeat(300).trim();
    expect(excerpt(project(`About:\n${long}`))[0].text).toBe(long);
  });

  it('knows when the dialog has more than the stage shows', () => {
    expect(hasMoreText(project('My Role:\nA.\n\nAbout:\nB.'))).toBe(false);
    expect(hasMoreText(project('A.\n\nKey Highlights:\n- One'))).toBe(true);
    expect(hasMoreText(project('A.\n\nB.\n\nC.'))).toBe(true);
    expect(hasMoreText(project(undefined))).toBe(false);
  });
});
