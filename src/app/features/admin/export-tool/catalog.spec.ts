import { AssetFile, Doc } from '../admin.models';
import { buildCatalog, folderOf, friendlyTitle, matches } from './catalog';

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

const site = (path: string, kind: AssetFile['kind'] = 'image', size = 500): AssetFile => ({
  path,
  size,
  kind,
});

describe('friendly titles', () => {
  it('turns file names into readable titles', () => {
    expect(friendlyTitle('aastu-capstone-recommendation-letter.webp')).toBe(
      'AASTU capstone recommendation letter',
    );
    expect(friendlyTitle('fasica-zewdie-cv.pdf')).toBe('Fasica zewdie CV');
    expect(friendlyTitle('screen-1.webp')).toBe('Screen 1');
  });
});

describe('the catalog', () => {
  const catalog = buildCatalog(
    [
      doc('a1', 'transcript.jpg', 'AASTU transcript'),
      doc('a2', 'letter.pdf', 'Letter'),
      doc('a3', 'cv.docx', 'Word CV'),
    ],
    [
      site('assets/documents/fasica-zewdie-cv.pdf', 'document'),
      site('assets/images/proof/bete-semay-experience-letter.webp'),
      site('assets/images/companies/awra.webp'),
      site('assets/images/projects/zgulit/screen-1.webp'),
      site('assets/images/brand/og-image.jpg'),
      site('assets/images/companies/gdg.svg'),
      site('assets/videos/zgulit/demo.mp4', 'video'),
    ],
  );
  const titles = (group: Parameters<typeof matches>[1]) =>
    catalog.filter((i) => matches(i, group, '')).map((i) => i.title);

  it('lists private and public files together, leaving out videos, SVGs and Word files', () => {
    expect(catalog.map((i) => i.key)).toEqual([
      'private:a1',
      'private:a2',
      'site:assets/documents/fasica-zewdie-cv.pdf',
      'site:assets/images/proof/bete-semay-experience-letter.webp',
      'site:assets/images/companies/awra.webp',
      'site:assets/images/projects/zgulit/screen-1.webp',
      'site:assets/images/brand/og-image.jpg',
    ]);
  });

  it('knows where each file comes from and how to fetch it', () => {
    const byKey = new Map(catalog.map((i) => [i.key, i]));
    expect(byKey.get('private:a1')!.url).toBe('/api/admin/documents/a1/file');
    expect(byKey.get('private:a1')!.source).toBe('private');
    expect(byKey.get('site:assets/documents/fasica-zewdie-cv.pdf')!.url).toBe(
      '/assets/documents/fasica-zewdie-cv.pdf',
    );
    expect(byKey.get('site:assets/documents/fasica-zewdie-cv.pdf')!.kind).toBe('pdf');
  });

  it('puts the CV, the letters and the private documents under "Documents and letters"', () => {
    expect(titles('documents')).toEqual([
      'AASTU transcript',
      'Letter',
      'Fasica zewdie CV',
      'Bete semay experience letter',
    ]);
  });

  it('shows only the private library, only logos, or only project images when asked', () => {
    expect(titles('private')).toEqual(['AASTU transcript', 'Letter']);
    expect(titles('logos')).toEqual(['Awra']);
    expect(titles('projects')).toEqual(['Zgulit: screen 1']);
    expect(titles('all')).toHaveLength(7);
  });

  it('searches by title or file name, ignoring case', () => {
    expect(catalog.filter((i) => matches(i, 'all', 'TRANSCRIPT')).map((i) => i.key)).toEqual([
      'private:a1',
    ]);
    expect(catalog.filter((i) => matches(i, 'all', 'og-image')).map((i) => i.title)).toEqual([
      'OG image',
    ]);
    expect(catalog.filter((i) => matches(i, 'documents', 'zzz'))).toEqual([]);
  });

  it('sorts site folders correctly', () => {
    expect(folderOf('assets/documents/x.pdf')).toBe('documents');
    expect(folderOf('assets/images/proof/x.webp')).toBe('documents');
    expect(folderOf('assets/images/companies/x.webp')).toBe('logos');
    expect(folderOf('assets/images/projects/p/x.webp')).toBe('projects');
    expect(folderOf('assets/images/profile/x.webp')).toBe('other');
  });
});
