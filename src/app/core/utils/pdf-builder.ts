import { PDFDocument, PDFPage } from 'pdf-lib';
import { kindOf } from './file-kinds';
import { PreparedImage, prepareForPdf, Quality } from './image-convert';

/**
 * Builds a PDF from images and other PDFs, in the order given. Runs in the browser, so the
 * files never leave this computer until you choose to save the result.
 */

export type PageSize = 'a4' | 'letter' | 'image';
export type Orientation = 'auto' | 'portrait' | 'landscape';
export type Margin = 'none' | 'small' | 'normal';

export interface PdfOptions {
  pageSize: PageSize;
  orientation: Orientation;
  margin: Margin;
  quality: Quality;
  title: string;
}

export interface SourceFile {
  name: string;
  blob: Blob;
}

export const DEFAULT_PDF_OPTIONS: PdfOptions = {
  pageSize: 'a4',
  orientation: 'auto',
  margin: 'small',
  quality: 'balanced',
  title: 'Documents',
};

/** Sizes in PDF points (1 point = 1/72 inch). */
const PAGE_POINTS: Record<'a4' | 'letter', { width: number; height: number }> = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};
export const MARGIN_POINTS: Record<Margin, number> = { none: 0, small: 18, normal: 36 };

/** A scan is assumed to be 150 dpi when the page should simply match the picture. */
const IMAGE_DPI = 150;

export function pageBox(
  size: PageSize,
  orientation: Orientation,
  imageWidth: number,
  imageHeight: number,
): { width: number; height: number } {
  if (size === 'image') {
    return { width: (imageWidth * 72) / IMAGE_DPI, height: (imageHeight * 72) / IMAGE_DPI };
  }
  const base = PAGE_POINTS[size];
  const landscape =
    orientation === 'landscape' || (orientation === 'auto' && imageWidth > imageHeight);
  return landscape ? { width: base.height, height: base.width } : { ...base };
}

/** The largest rectangle with the picture's shape that fits inside the box, centred. */
export function fitInside(
  imageWidth: number,
  imageHeight: number,
  boxWidth: number,
  boxHeight: number,
  inset: number,
): { x: number; y: number; width: number; height: number } {
  const availableWidth = Math.max(1, boxWidth - inset * 2);
  const availableHeight = Math.max(1, boxHeight - inset * 2);
  const scale = Math.min(availableWidth / imageWidth, availableHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return { x: (boxWidth - width) / 2, y: (boxHeight - height) / 2, width, height };
}

export interface BuildDeps {
  /** Replaceable so tests do not need a canvas. */
  prepare?: (blob: Blob, quality: Quality) => Promise<PreparedImage>;
}

export async function buildPdf(
  files: readonly SourceFile[],
  options: PdfOptions,
  deps: BuildDeps = {},
): Promise<Uint8Array> {
  if (!files.length) throw new Error('Choose at least one file.');
  const prepare = deps.prepare ?? prepareForPdf;
  const pdf = await PDFDocument.create();

  for (const file of files) {
    const kind = kindOf(file.name);
    if (kind === 'pdf') {
      const source = await PDFDocument.load(await file.blob.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const pages = await pdf.copyPages(source, source.getPageIndices());
      pages.forEach((page) => pdf.addPage(page));
    } else if (kind === 'image') {
      const image = await prepare(file.blob, options.quality);
      const embedded =
        image.format === 'png' ? await pdf.embedPng(image.bytes) : await pdf.embedJpg(image.bytes);
      const box = pageBox(options.pageSize, options.orientation, image.width, image.height);
      const page: PDFPage = pdf.addPage([box.width, box.height]);
      const place = fitInside(
        image.width,
        image.height,
        box.width,
        box.height,
        MARGIN_POINTS[options.margin],
      );
      page.drawImage(embedded, place);
    } else {
      throw new Error(`"${file.name}" is not an image or a PDF, so it cannot go into a PDF.`);
    }
  }

  pdf.setTitle(options.title || 'Documents');
  pdf.setProducer('Fasica Zewdie portfolio');
  pdf.setCreator('Fasica Zewdie portfolio');
  return pdf.save();
}
