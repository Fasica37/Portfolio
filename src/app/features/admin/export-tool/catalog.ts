import { FileKind, kindOf } from '../../../core/utils/file-kinds';
import { AssetFile, Doc } from '../admin.models';

/**
 * Everything that can go into a PDF, in one list: the private library, the files published on the
 * site (CV, letters, certificates, logos, screenshots), and files picked from this computer.
 */

export type Source = 'private' | 'site' | 'local';
export type Group = 'documents' | 'private' | 'logos' | 'projects' | 'all';

export interface CatalogItem {
  /** Unique and stable, e.g. "private:abc123" or "site:assets/documents/fasica-zewdie-cv.pdf". */
  key: string;
  title: string;
  fileName: string;
  size: number;
  kind: Exclude<FileKind, 'other'>;
  source: Source;
  /** Where the preview and the file itself are fetched from. Not set for files from this computer. */
  url?: string;
  /** Which site folder it lives in (site files only). */
  folder?: 'documents' | 'logos' | 'projects' | 'other';
}

export const GROUPS: readonly { id: Group; label: string }[] = [
  { id: 'documents', label: 'Documents and letters' },
  { id: 'private', label: 'My private library' },
  { id: 'logos', label: 'Company logos' },
  { id: 'projects', label: 'Project images' },
  { id: 'all', label: 'Everything' },
];

export const SOURCE_LABELS: Record<Source, string> = {
  private: 'Private',
  site: 'On the site',
  local: 'This computer',
};

const ACRONYMS = new Set(['aastu', 'cv', 'gdg', 'id', 'ui', 'ux', 'nf', 'api', 'bsc', 'og']);

/** "aastu-university-transcript.jpg" -> "AASTU university transcript". */
export function friendlyTitle(fileName: string): string {
  const words = fileName
    .replace(/\.[^./\\]+$/, '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) => (ACRONYMS.has(w.toLowerCase()) ? w.toUpperCase() : w.toLowerCase()));
  if (!words.length) return fileName;
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return words.join(' ');
}

export function folderOf(path: string): NonNullable<CatalogItem['folder']> {
  if (path.startsWith('assets/documents/') || path.startsWith('assets/images/proof/'))
    return 'documents';
  if (path.startsWith('assets/images/companies/')) return 'logos';
  if (path.startsWith('assets/images/projects/')) return 'projects';
  return 'other';
}

/** Project screenshots all have names like "screen-1", so the project folder is part of the title. */
function siteTitle(path: string): string {
  const parts = path.split('/');
  const name = friendlyTitle(parts[parts.length - 1]);
  return folderOf(path) === 'projects'
    ? `${friendlyTitle(parts[parts.length - 2])}: ${name.toLowerCase()}`
    : name;
}

export function buildCatalog(
  documents: readonly Doc[],
  siteFiles: readonly AssetFile[],
): CatalogItem[] {
  const privateItems: CatalogItem[] = documents
    .filter((d) => kindOf(d.filename) !== 'other')
    .map((d) => ({
      key: `private:${d.id}`,
      title: d.title,
      fileName: d.filename,
      size: d.size,
      kind: kindOf(d.filename) as 'image' | 'pdf',
      source: 'private' as const,
      url: `/api/admin/documents/${d.id}/file`,
    }));

  const siteItems: CatalogItem[] = siteFiles
    .filter((f) => kindOf(f.path) !== 'other')
    .map((f) => ({
      key: `site:${f.path}`,
      title: siteTitle(f.path),
      fileName: f.path.split('/').pop()!,
      size: f.size,
      kind: kindOf(f.path) as 'image' | 'pdf',
      source: 'site' as const,
      url: `/${f.path}`,
      folder: folderOf(f.path),
    }));

  return [...privateItems, ...siteItems];
}

export function matches(item: CatalogItem, group: Group, query: string): boolean {
  const inGroup =
    group === 'all' ||
    (group === 'private' && item.source === 'private') ||
    (group === 'documents' && (item.source === 'private' || item.folder === 'documents')) ||
    (group === 'logos' && item.folder === 'logos') ||
    (group === 'projects' && item.folder === 'projects');
  if (!inGroup) return false;
  const q = query.trim().toLowerCase();
  return !q || `${item.title} ${item.fileName}`.toLowerCase().includes(q);
}
