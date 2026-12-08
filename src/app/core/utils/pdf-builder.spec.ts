// @vitest-environment node
import { PDFDocument } from 'pdf-lib';
import { buildPdf, DEFAULT_PDF_OPTIONS, fitInside, pageBox, PdfOptions } from './pdf-builder';
import { PreparedImage } from './image-convert';

/** A real 1x1 PNG, so the PDF library has something valid to embed. */
const PNG = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  ),
);

/** Pretends every picture is the size its file name says, e.g. "wide-2000x1000.png". */
const fakePrepare = async (blob: Blob): Promise<PreparedImage> => {
  const [width, height] = (blob as Blob & { dims: [number, number] }).dims;
  return { bytes: PNG, format: 'png', width, height };
};

const picture = (name: string, width: number, height: number) => {
  const blob = new Blob([PNG], { type: 'image/png' }) as Blob & { dims: [number, number] };
  blob.dims = [width, height];
  return { name, blob };
};

const options = (overrides: Partial<PdfOptions> = {}): PdfOptions => ({
  ...DEFAULT_PDF_OPTIONS,
  ...overrides,
});

const sizes = async (bytes: Uint8Array) => {
  const pdf = await PDFDocument.load(bytes);
  return pdf.getPages().map((p) => p.getSize());
};

describe('page layout', () => {
  it('gives A4 and Letter pages in portrait or landscape, and decides automatically from the picture', () => {
    expect(pageBox('a4', 'portrait', 100, 50)).toEqual({ width: 595.28, height: 841.89 });
    expect(pageBox('a4', 'landscape', 50, 100)).toEqual({ width: 841.89, height: 595.28 });
    expect(pageBox('a4', 'auto', 2000, 1000)).toEqual({ width: 841.89, height: 595.28 });
    expect(pageBox('a4', 'auto', 1000, 2000)).toEqual({ width: 595.28, height: 841.89 });
    expect(pageBox('letter', 'portrait', 1, 1)).toEqual({ width: 612, height: 792 });
  });

  it('can make the page match the picture (assuming a 150 dpi scan)', () => {
    expect(pageBox('image', 'auto', 1500, 750)).toEqual({ width: 720, height: 360 });
  });

  it('fits a picture inside the page, centred, without stretching it', () => {
    const wide = fitInside(2000, 1000, 600, 800, 0);
    expect(wide.width).toBe(600);
    expect(wide.height).toBe(300);
    expect(wide.x).toBe(0);
    expect(wide.y).toBe(250);

    const tall = fitInside(1000, 2000, 600, 800, 0);
    expect(tall.height).toBe(800);
    expect(tall.width).toBe(400);
    expect(tall.x).toBe(100);
  });

  it('leaves room for the margins', () => {
    const placed = fitInside(1000, 1000, 600, 800, 50);
    expect(placed.width).toBe(500);
    expect(placed.x).toBe(50);
    expect(placed.y).toBe(150);
  });
});

describe('building a PDF', () => {
  it('puts one picture on each page, in the order given, sized for its shape', async () => {
    const bytes = await buildPdf(
      [
        picture('landscape.png', 2000, 1000),
        picture('portrait.png', 1000, 2000),
        picture('square.png', 1000, 1000),
      ],
      options(),
      { prepare: fakePrepare },
    );
    const pages = await sizes(bytes);
    expect(pages).toHaveLength(3);
    expect(pages[0].width).toBeGreaterThan(pages[0].height); // landscape
    expect(pages[1].width).toBeLessThan(pages[1].height); // portrait
    expect(pages[2].width).toBeLessThan(pages[2].height); // square goes on a portrait page
  });

  it('keeps the order when files are reversed', async () => {
    const files = [picture('a.png', 2000, 1000), picture('b.png', 1000, 2000)];
    const forward = await sizes(await buildPdf(files, options(), { prepare: fakePrepare }));
    const backward = await sizes(
      await buildPdf([...files].reverse(), options(), { prepare: fakePrepare }),
    );
    expect(forward[0]).toEqual(backward[1]);
    expect(forward[1]).toEqual(backward[0]);
  });

  it('merges existing PDFs page by page, between pictures, in order', async () => {
    const other = await PDFDocument.create();
    other.addPage([300, 400]);
    other.addPage([310, 410]);
    const pdfBytes = await other.save();

    const bytes = await buildPdf(
      [
        picture('first.png', 1000, 2000),
        { name: 'letter.pdf', blob: new Blob([pdfBytes as BlobPart]) },
        picture('last.png', 1000, 2000),
      ],
      options(),
      { prepare: fakePrepare },
    );
    const pages = await sizes(bytes);
    expect(pages.map((p) => Math.round(p.width))).toEqual([595, 300, 310, 595]);
  });

  it('can match each page to its picture', async () => {
    const bytes = await buildPdf([picture('x.png', 1500, 750)], options({ pageSize: 'image' }), {
      prepare: fakePrepare,
    });
    const [page] = await sizes(bytes);
    expect(Math.round(page.width)).toBe(720);
    expect(Math.round(page.height)).toBe(360);
  });

  it('records the title', async () => {
    const bytes = await buildPdf(
      [picture('x.png', 10, 10)],
      options({ title: 'Angular certification' }),
      {
        prepare: fakePrepare,
      },
    );
    expect((await PDFDocument.load(bytes)).getTitle()).toBe('Angular certification');
  });

  it('refuses an empty list and files that are not images or PDFs', async () => {
    await expect(buildPdf([], options())).rejects.toThrow('at least one file');
    await expect(
      buildPdf([{ name: 'cv.docx', blob: new Blob(['x']) }], options(), { prepare: fakePrepare }),
    ).rejects.toThrow('not an image or a PDF');
  });
});
