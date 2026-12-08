import { TestBed } from '@angular/core/testing';
import { Doc } from '../admin.models';
import { ExportToolComponent } from './export-tool';

const doc = (id: string, filename: string, title = filename): Doc => ({
  id,
  title,
  description: '',
  filename,
  size: 1000,
  contentType: 'x',
  requestable: false,
  createdAt: '2026-01-01',
});

describe('ExportToolComponent', () => {
  async function setup(documents: Doc[]) {
    await TestBed.configureTestingModule({ imports: [ExportToolComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExportToolComponent);
    fixture.componentRef.setInput('documents', documents);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const names = () =>
      Array.from(el.querySelectorAll('.order .order__name')).map(
        (n) => n.textContent!.trim().split(' ')[0],
      );
    return { fixture, el, cmp: fixture.componentInstance, names };
  }

  const docs = [
    doc('1', 'passport.jpg'),
    doc('2', 'transcript.jpg'),
    doc('3', 'letter.pdf'),
    doc('4', 'cv.docx'),
  ];

  it('offers images and PDFs from the library, but not other file types', async () => {
    const { cmp } = await setup(docs);
    expect(cmp.available().map((d) => d.filename)).toEqual([
      'passport.jpg',
      'transcript.jpg',
      'letter.pdf',
    ]);
  });

  it('adds files in the order you pick them, and each can be added once', async () => {
    const { fixture, cmp, names } = await setup(docs);
    cmp.addDocument(docs[1]);
    cmp.addDocument(docs[0]);
    fixture.detectChanges();

    expect(names()).toEqual(['transcript.jpg', 'passport.jpg']);
    expect(cmp.available().map((d) => d.id)).toEqual(['3']);
  });

  it('lets you move files up and down and remove them', async () => {
    const { fixture, cmp, names } = await setup(docs);
    cmp.addAllDocuments();
    fixture.detectChanges();
    expect(names()).toEqual(['passport.jpg', 'transcript.jpg', 'letter.pdf']);

    cmp.move(2, -1);
    cmp.move(0, 1);
    fixture.detectChanges();
    expect(names()).toEqual(['letter.pdf', 'passport.jpg', 'transcript.jpg']);

    cmp.remove(1);
    fixture.detectChanges();
    expect(names()).toEqual(['letter.pdf', 'transcript.jpg']);

    cmp.clear();
    fixture.detectChanges();
    expect(names()).toEqual([]);
  });

  it('disables the move buttons that would go past either end', async () => {
    const { fixture, el, cmp } = await setup(docs);
    cmp.addAllDocuments();
    fixture.detectChanges();
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.order li'));
    const buttons = (row: HTMLElement) =>
      Array.from(row.querySelectorAll<HTMLButtonElement>('button'));

    expect(buttons(rows[0])[0].disabled).toBe(true); // first row: up
    expect(buttons(rows[0])[1].disabled).toBe(false);
    expect(buttons(rows[2])[1].disabled).toBe(true); // last row: down
  });

  it('asks for a file before it makes anything', async () => {
    const { fixture, el, cmp } = await setup(docs);
    await cmp.download();
    fixture.detectChanges();
    expect(el.textContent).toContain('Add at least one file first.');
  });

  it('warns that PDFs cannot become images', async () => {
    const { fixture, el, cmp } = await setup(docs);
    cmp.addAllDocuments();
    cmp.mode.set('separate');
    cmp.separateFormat.set('png');
    fixture.detectChanges();
    expect(el.textContent).toContain('A PDF cannot be turned into an image here');
  });

  it('shows page settings for PDF output only', async () => {
    const { fixture, el, cmp } = await setup(docs);
    expect(el.querySelector('#ex-size')).toBeTruthy();
    cmp.mode.set('separate');
    cmp.separateFormat.set('png');
    fixture.detectChanges();
    expect(el.querySelector('#ex-size')).toBeNull();
  });
});
