import { ImageFormat, mimeFor } from './file-kinds';

/**
 * Image conversion in the browser, through a canvas. Nothing is uploaded: the file is decoded,
 * redrawn and re-encoded on this computer. `createImageBitmap` applies the phone-camera rotation
 * (EXIF), so photos of documents come out the right way up.
 */

export type Quality = 'small' | 'balanced' | 'original';

/** Longest edge in pixels (0 = never shrink) and JPEG quality for each preset. */
export const QUALITY: Record<Quality, { maxEdge: number; jpeg: number; label: string }> = {
  small: { maxEdge: 1600, jpeg: 0.72, label: 'Small file' },
  balanced: { maxEdge: 2400, jpeg: 0.85, label: 'Balanced' },
  original: { maxEdge: 0, jpeg: 0.92, label: 'Best quality' },
};

export interface PreparedImage {
  bytes: Uint8Array;
  /** What the bytes are, so the PDF builder embeds them correctly. */
  format: 'jpg' | 'png';
  width: number;
  height: number;
}

function targetSize(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  if (!maxEdge || Math.max(width, height) <= maxEdge) return { width, height };
  const scale = maxEdge / Math.max(width, height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('The browser could not encode this image.')),
      mime,
      quality,
    );
  });
}

async function draw(source: Blob, maxEdge: number, whiteBackground: boolean) {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This file could not be read as an image.');
  }
  const { width, height } = targetSize(bitmap.width, bitmap.height, maxEdge);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot convert images.');
  if (whiteBackground) {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return { canvas, width, height };
}

/** Converts one image to another format, optionally shrinking it. */
export async function convertImage(
  source: Blob,
  format: ImageFormat,
  quality: Quality = 'original',
): Promise<Blob> {
  const preset = QUALITY[quality];
  // JPEG has no transparency, so transparent areas become white instead of black.
  const { canvas } = await draw(source, preset.maxEdge, format === 'jpg');
  return canvasToBlob(canvas, mimeFor(format), format === 'png' ? undefined : preset.jpeg);
}

/** An image ready to be placed on a PDF page: always an upright JPEG on a white background. */
export async function prepareForPdf(source: Blob, quality: Quality): Promise<PreparedImage> {
  const preset = QUALITY[quality];
  const { canvas, width, height } = await draw(source, preset.maxEdge, true);
  const blob = await canvasToBlob(canvas, 'image/jpeg', preset.jpeg);
  return { bytes: new Uint8Array(await blob.arrayBuffer()), format: 'jpg', width, height };
}
