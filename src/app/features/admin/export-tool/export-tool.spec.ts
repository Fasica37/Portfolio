import { TestBed } from '@angular/core/testing';
import { AssetFile, Doc } from '../admin.models';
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

const DOCS = [
  doc('1', 'transcript.jpg', 'AASTU transcript'),
  doc('2', 'letter.pdf', 'Ethio Clicks letter'),
  doc('3', 'cv.docx'),
];
const SITE: AssetFile[] = [
  { path: 'assets/documents/fasica-zewdie-cv.pdf', size: 150000, kind: 'document' },
  { path: 'assets/images/proof/bete-semay-experience-letter.webp', size: 160000, kind: 'image' },
  { path: 'assets/images/companies/awra.webp', size: 3000, kind: 'image' },
];

describe('ExportToolComponent', () => {
  async function setup(documents: Doc[] = DOCS, siteFiles: AssetFile[] = SITE) {
    await TestBed.configureTestingModule({ imports: [ExportToolComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExportToolComponent);
    fixture.componentRef.setInput('documents', documents);
    fixture.componentRef.setInput('siteFiles', siteFiles);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const tiles = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.tile'));
    const tileTitles = () =>
      tiles().map((t) => t.querySelector('.tile__title')!.textContent!.trim());
    const order = () =>
      Array.from(el.querySelectorAll('.order .order__name')).map((n) =>
        n.textContent!.trim().split(' · ')[0].trim(),
      );
    const chip = (label: string) =>
      Array.from(el.querySelectorAll<HTMLButtonElement>('.chip')).find((c) =>
        c.textContent!.includes(label),
      )!;
    return { fixture, el, cmp: fixture.componentInstance, tiles, tileTitles, order, chip };
  }

  it('shows private documents and the files on the site side by side, as pictures to pick from', async () => {
    const { tileTitles, el } = await setup();
    expect(tileTitles()).toEqual([
      'AASTU transcript',
      'Ethio Clicks letter',
      'Fasica zewdie CV',
      'Bete semay experience letter',
    ]);
    expect(el.querySelectorAll('.tile img').length).toBe(2); // the two images; PDFs show a PDF mark
    expect(el.querySelectorAll('.tile__pdf').length).toBe(2);
  });

  it('labels each tile Private or On the site', async () => {
    const { tiles } = await setup();
    const tags = tiles().map((t) => t.querySelector('.tag')!.textContent!.trim());
    expect(tags).toEqual(['Private', 'Private', 'On the site', 'On the site']);
  });

  it('switches groups and shows how many files each has', async () => {
    const { fixture, chip, tileTitles } = await setup();
    expect(chip('Everything').textContent).toContain('5');
    expect(chip('My private library').textContent).toContain('2');

    chip('Company logos').click();
    fixture.detectChanges();
    expect(tileTitles()).toEqual(['Awra']);

    chip('My private library').click();
    fixture.detectChanges();
    expect(tileTitles()).toEqual(['AASTU transcript', 'Ethio Clicks letter']);
  });

  it('searches', async () => {
    const { fixture, el, tileTitles } = await setup();
    const input = el.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = 'transcript';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(tileTitles()).toEqual(['AASTU transcript']);
  });

  it('adds files in the order you click them, with the position shown on the picture', async () => {
    const { fixture, tiles, order } = await setup();
    tiles()[2].click(); // CV
    tiles()[1].click(); // letter
    tiles()[0].click(); // transcript
    fixture.detectChanges();

    expect(order()).toEqual(['Fasica zewdie CV', 'Ethio Clicks letter', 'AASTU transcript']);
    expect(tiles().map((t) => t.querySelector('.tile__order')?.textContent?.trim() ?? '')).toEqual([
      '3',
      '2',
      '1',
      '',
    ]);
    expect(tiles()[0].getAttribute('aria-pressed')).toBe('true');
    expect(tiles()[3].getAttribute('aria-pressed')).toBe('false');
  });

  it('takes a file off the list when you click it again, and renumbers the rest', async () => {
    const { fixture, tiles, order } = await setup();
    tiles()[0].click();
    tiles()[1].click();
    tiles()[2].click();
    tiles()[1].click(); // off again
    fixture.detectChanges();

    expect(order()).toEqual(['AASTU transcript', 'Fasica zewdie CV']);
    expect(tiles()[2].querySelector('.tile__order')!.textContent!.trim()).toBe('2');
  });

  it('adds everything shown with one button', async () => {
    const { fixture, cmp, order } = await setup();
    cmp.addAllVisible();
    fixture.detectChanges();
    expect(order()).toHaveLength(4);
  });

  it('lets you move files up and down and remove them', async () => {
    const { fixture, cmp, order } = await setup();
    cmp.addAllVisible();
    fixture.detectChanges();
    expect(order()).toEqual([
      'AASTU transcript',
      'Ethio Clicks letter',
      'Fasica zewdie CV',
      'Bete semay experience letter',
    ]);

    cmp.move(3, -1);
    cmp.move(0, 1);
    fixture.detectChanges();
    expect(order()).toEqual([
      'Ethio Clicks letter',
      'AASTU transcript',
      'Bete semay experience letter',
      'Fasica zewdie CV',
    ]);

    cmp.remove(1);
    fixture.detectChanges();
    expect(order()).toEqual([
      'Ethio Clicks letter',
      'Bete semay experience letter',
      'Fasica zewdie CV',
    ]);
  });

  it('disables the move buttons that would go past either end', async () => {
    const { fixture, el, cmp } = await setup();
    cmp.addAllVisible();
    fixture.detectChanges();
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.order li'));
    const buttons = (row: HTMLElement) =>
      Array.from(row.querySelectorAll<HTMLButtonElement>('button'));
    expect(buttons(rows[0])[0].disabled).toBe(true);
    expect(buttons(rows[rows.length - 1])[1].disabled).toBe(true);
  });

  it('says what to do when the private library is still empty', async () => {
    const { fixture, el, chip } = await setup([], SITE);
    chip('My private library').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('documents:import');
  });

  it('asks for a file before it makes anything', async () => {
    const { fixture, el, cmp } = await setup();
    await cmp.download();
    fixture.detectChanges();
    expect(el.textContent).toContain('Add at least one file first.');
  });

  it('warns that PDFs cannot become images', async () => {
    const { fixture, el, cmp } = await setup();
    cmp.addAllVisible();
    cmp.mode.set('separate');
    cmp.separateFormat.set('png');
    fixture.detectChanges();
    expect(el.textContent).toContain('A PDF cannot be turned into an image here');
  });

  it('shows page settings for PDF output only', async () => {
    const { fixture, el, cmp } = await setup();
    expect(el.querySelector('#ex-size')).toBeTruthy();
    cmp.mode.set('separate');
    cmp.separateFormat.set('png');
    fixture.detectChanges();
    expect(el.querySelector('#ex-size')).toBeNull();
  });
});
