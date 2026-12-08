/** Which files can be stored as private documents, and how their names are cleaned. */

/** Vercel functions accept request bodies up to 4.5 MB, so 4 MB is the working limit per file. */
export const MAX_UPLOAD_BYTES = 4 * 1000 * 1000;

/** Only these types are accepted, and the type is decided by the extension, not by the client. */
export const FILE_TYPES: Record<string, { contentType: string; inline: boolean }> = {
  pdf: { contentType: 'application/pdf', inline: true },
  png: { contentType: 'image/png', inline: true },
  jpg: { contentType: 'image/jpeg', inline: true },
  jpeg: { contentType: 'image/jpeg', inline: true },
  webp: { contentType: 'image/webp', inline: true },
  docx: {
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    inline: false,
  },
};

export function extensionOf(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? '';
}

export function safeFilename(name: string): string {
  const cleaned = name
    .replace(/[^A-Za-z0-9._ -]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(-100);
  return cleaned || 'document';
}
