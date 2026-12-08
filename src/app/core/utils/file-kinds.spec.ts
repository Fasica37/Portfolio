import {
  kindOf,
  moveItem,
  removeItem,
  slugify,
  stripExtension,
  swapExtension,
  uniqueNames,
} from './file-kinds';

describe('file helpers', () => {
  it('tells images, PDFs and everything else apart by name', () => {
    expect(kindOf('scan.JPG')).toBe('image');
    expect(kindOf('scan.jpeg')).toBe('image');
    expect(kindOf('photo.webp')).toBe('image');
    expect(kindOf('letter.pdf')).toBe('pdf');
    expect(kindOf('cv.docx')).toBe('other');
    expect(kindOf('noextension')).toBe('other');
  });

  it('changes and removes extensions without touching dots in the name', () => {
    expect(stripExtension('my.file.name.jpg')).toBe('my.file.name');
    expect(swapExtension('passport-scan.jpg', 'pdf')).toBe('passport-scan.pdf');
    expect(swapExtension('noextension', 'png')).toBe('noextension.png');
  });

  it('makes tidy file names from titles', () => {
    expect(slugify('Angular certification (2023)')).toBe('angular-certification-2023');
    expect(slugify('  Ünïcode  Name ')).toBe('unicode-name');
    expect(slugify('***')).toBe('document');
  });

  it('keeps names unique inside a zip', () => {
    expect(uniqueNames(['a.png', 'b.png', 'a.png', 'a.png'])).toEqual([
      'a.png',
      'b.png',
      'a-2.png',
      'a-3.png',
    ]);
    expect(uniqueNames(['x', 'x'])).toEqual(['x', 'x-2']);
  });

  it('moves items up and down without changing the original list', () => {
    const list = ['a', 'b', 'c'];
    expect(moveItem(list, 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(list, 1, 1)).toEqual(['a', 'c', 'b']);
    expect(list).toEqual(['a', 'b', 'c']);
  });

  it('leaves the list alone when a move would go past either end', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 5, -1)).toEqual(['a', 'b']);
  });

  it('removes one item', () => {
    expect(removeItem(['a', 'b', 'c'], 1)).toEqual(['a', 'c']);
  });
});
