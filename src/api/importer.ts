import { extensionOf, FILE_TYPES, MAX_UPLOAD_BYTES, safeFilename } from './file-types';
import { DocumentMeta, makeDocumentMeta, Repo } from './repo';

/**
 * Puts the files from the local `private-documents/` folder into the private library in one go,
 * instead of uploading them one by one in /admin. Nothing is made public: every document is
 * stored unlisted, so only you (and people you send a private link to) can ever see it.
 */

export interface LocalFile {
  /** Path inside the folder, with forward slashes, e.g. "education/aastu-university-transcript.jpg". */
  relativePath: string;
  size: number;
}

export interface PlannedImport extends LocalFile {
  title: string;
  description: string;
  filename: string;
}

export interface SkippedImport {
  relativePath: string;
  reason: string;
}

const ACRONYMS = new Set(['aastu', 'cv', 'gdg', 'id', 'ui', 'ux', 'nf', 'api', 'bsc']);

/** "aastu-university-transcript.jpg" -> "AASTU university transcript". */
export function titleFromFilename(filename: string): string {
  const words = filename
    .replace(/\.[^./\\]+$/, '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => (ACRONYMS.has(word.toLowerCase()) ? word.toUpperCase() : word.toLowerCase()));
  if (!words.length) return 'Document';
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return words.join(' ');
}

/** The folder name as a short description: "education" -> "Education". */
function descriptionFromFolder(relativePath: string): string {
  const folder = relativePath.split('/')[0];
  return relativePath.includes('/') ? folder.charAt(0).toUpperCase() + folder.slice(1) : '';
}

export function planImport(
  files: readonly LocalFile[],
  existing: readonly Pick<DocumentMeta, 'filename'>[],
  options: { includeIdentity?: boolean } = {},
): { add: PlannedImport[]; skip: SkippedImport[] } {
  const add: PlannedImport[] = [];
  const skip: SkippedImport[] = [];
  const known = new Set(existing.map((d) => d.filename.toLowerCase()));

  for (const file of [...files].sort((a, b) => a.relativePath.localeCompare(b.relativePath))) {
    const segments = file.relativePath.split('/');
    const name = segments[segments.length - 1];
    const reject = (reason: string) => skip.push({ relativePath: file.relativePath, reason });

    if (name.startsWith('.') || /^readme/i.test(name)) continue; // not documents: ignore quietly
    if (segments.includes('originals')) {
      reject('the full-resolution originals of documents that are already on the site');
      continue;
    }
    if (segments[0] === 'identity' && !options.includeIdentity) {
      reject('identity document (add --include-identity if you want it in the library)');
      continue;
    }
    if (!FILE_TYPES[extensionOf(name)]) {
      reject('only PDF, PNG, JPG, WebP and DOCX files can be stored');
      continue;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      reject(
        `larger than 4 MB (${(file.size / 1_000_000).toFixed(1)} MB): reduce it in the Make a file tab first`,
      );
      continue;
    }
    const filename = safeFilename(name);
    if (known.has(filename.toLowerCase())) {
      reject('already in the library');
      continue;
    }
    known.add(filename.toLowerCase());
    add.push({
      ...file,
      filename,
      title: titleFromFilename(name),
      description: descriptionFromFolder(file.relativePath),
    });
  }
  return { add, skip };
}

/** Stores each planned file. `read` gives the bytes of a file by its relative path. */
export async function runImport(
  repo: Repo,
  planned: readonly PlannedImport[],
  read: (relativePath: string) => Promise<Uint8Array>,
  nowMs: number = Date.now(),
  onProgress: (done: number, total: number, file: PlannedImport) => void = () => undefined,
): Promise<DocumentMeta[]> {
  const saved: DocumentMeta[] = [];
  for (const [index, file] of planned.entries()) {
    const type = FILE_TYPES[extensionOf(file.filename)];
    const meta = makeDocumentMeta({
      title: file.title,
      description: file.description,
      filename: file.filename,
      contentType: type.contentType,
      size: file.size,
      requestable: false,
      nowMs,
    });
    await repo.saveDocument(meta, await read(file.relativePath));
    saved.push(meta);
    onProgress(index + 1, planned.length, file);
  }
  return saved;
}
