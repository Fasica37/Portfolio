// @vitest-environment node
import { MemoryStore } from './memory-store';
import { planImport, runImport, titleFromFilename } from './importer';
import { Repo } from './repo';

const file = (relativePath: string, size = 1000) => ({ relativePath, size });

describe('titles from file names', () => {
  it('makes readable titles and keeps well-known acronyms in capitals', () => {
    expect(titleFromFilename('aastu-university-transcript.jpg')).toBe(
      'AASTU university transcript',
    );
    expect(titleFromFilename('grade-12-entrance-exam-result.jpg')).toBe(
      'Grade 12 entrance exam result',
    );
    expect(titleFromFilename('national_id.PNG')).toBe('National ID');
    expect(titleFromFilename('fasica-zewdie-cv.pdf')).toBe('Fasica zewdie CV');
    expect(titleFromFilename('.jpg')).toBe('Document');
  });
});

describe('planning an import', () => {
  it('adds documents and notes the folder as the description', () => {
    const { add, skip } = planImport(
      [file('education/aastu-university-transcript.jpg'), file('work/awra-letter.jpg')],
      [],
    );
    expect(skip).toEqual([]);
    expect(add.map((a) => [a.title, a.description])).toEqual([
      ['AASTU university transcript', 'Education'],
      ['Awra letter', 'Work'],
    ]);
  });

  it('leaves out identity documents unless you ask for them', () => {
    const files = [file('identity/passport.jpg'), file('education/x.jpg')];
    expect(planImport(files, []).add.map((a) => a.relativePath)).toEqual(['education/x.jpg']);
    expect(planImport(files, []).skip[0].reason).toContain('--include-identity');
    expect(planImport(files, [], { includeIdentity: true }).add).toHaveLength(2);
  });

  it('skips the originals folder, notes, hidden files, unsupported types and files that are too big', () => {
    const { add, skip } = planImport(
      [
        file('originals/degree.jpg'),
        file('README.md'),
        file('education/.DS_Store'),
        file('education/notes.txt'),
        file('education/huge.pdf', 5_000_000),
        file('education/ok.pdf'),
      ],
      [],
    );
    expect(add.map((a) => a.relativePath)).toEqual(['education/ok.pdf']);
    expect(skip.map((s) => s.relativePath).sort()).toEqual([
      'education/huge.pdf',
      'education/notes.txt',
      'originals/degree.jpg',
    ]);
    expect(skip.find((s) => s.relativePath.endsWith('huge.pdf'))!.reason).toContain('4 MB');
  });

  it('does not add a file that is already in the library, nor two files with the same name', () => {
    const { add, skip } = planImport(
      [file('education/a.jpg'), file('work/a.jpg'), file('work/b.jpg')],
      [{ id: 'b', filename: 'B.JPG' }],
    );
    expect(add.map((a) => a.relativePath)).toEqual(['education/a.jpg']);
    expect(skip).toHaveLength(2);
    expect(skip.every((s) => s.reason.startsWith('already in the library'))).toBe(true);
  });
});

describe('running an import', () => {
  it('stores each file privately and unlisted, with the right type', async () => {
    const store = new MemoryStore();
    const repo = new Repo(store, () => 1_700_000_000_000);
    const { add } = planImport(
      [file('education/transcript.jpg', 3), file('work/letter.pdf', 3)],
      [],
    );
    const progress: string[] = [];

    const saved = await runImport(
      repo,
      add,
      async () => new Uint8Array([1, 2, 3]),
      1_700_000_000_000,
      (d, t) => progress.push(`${d}/${t}`),
    );

    expect(saved.map((d) => [d.title, d.contentType, d.requestable])).toEqual([
      ['Transcript', 'image/jpeg', false],
      ['Letter', 'application/pdf', false],
    ]);
    expect(progress).toEqual(['1/2', '2/2']);
    expect((await repo.listDocuments()).map((d) => d.filename).sort()).toEqual([
      'letter.pdf',
      'transcript.jpg',
    ]);
    const stored = await store.get(saved[0].filePath);
    expect(new Uint8Array(await new Response(stored!.stream).arrayBuffer())).toEqual(
      new Uint8Array([1, 2, 3]),
    );
  });

  it('is safe to run twice: the second run finds nothing new', async () => {
    const repo = new Repo(new MemoryStore());
    const files = [file('education/a.jpg')];
    await runImport(repo, planImport(files, []).add, async () => new Uint8Array([1]));
    expect(planImport(files, await repo.listDocuments()).add).toEqual([]);
  });

  it('names the AI profile properly and can replace an older copy', () => {
    const files = [
      { relativePath: 'ai-profile/fasica-zewdie-complete-profile.pdf', size: 500_000 },
    ];
    const existing = [{ id: 'old1', filename: 'fasica-zewdie-complete-profile.pdf' }];
    expect(planImport(files, existing).skip[0].reason).toContain('--replace');
    const plan = planImport(files, existing, { replace: true });
    expect(plan.replaced).toEqual(['old1']);
    expect(plan.add[0].title).toBe('Complete profile for AI (cover letters)');
  });
});
