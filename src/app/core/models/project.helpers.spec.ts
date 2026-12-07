import { describe as describeText, projectVideos } from './project.helpers';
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
