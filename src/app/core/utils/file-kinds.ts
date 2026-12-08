/** Small helpers for working with file names and types. No browser APIs, so they are easy to test. */

export type ImageFormat = 'png' | 'jpg' | 'webp';
export type FileKind = 'image' | 'pdf' | 'other';

export const IMAGE_FORMATS: readonly { id: ImageFormat; label: string; mime: string }[] = [
  { id: 'png', label: 'PNG', mime: 'image/png' },
  { id: 'jpg', label: 'JPG', mime: 'image/jpeg' },
  { id: 'webp', label: 'WebP', mime: 'image/webp' },
];

export function mimeFor(format: ImageFormat): string {
  return IMAGE_FORMATS.find((f) => f.id === format)!.mime;
}

/** What kind of file this is, judged by its name (the server decides types by extension too). */
export function kindOf(filename: string): FileKind {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif'].includes(ext)) return 'image';
  if (ext === 'pdf') return 'pdf';
  return 'other';
}

export function stripExtension(filename: string): string {
  return filename.replace(/\.[^./\\]+$/, '');
}

export function swapExtension(filename: string, extension: string): string {
  return `${stripExtension(filename)}.${extension}`;
}

/** Turns a title into a tidy file name: "Angular certification (2023)" -> "angular-certification-2023". */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'document';
}

/** Makes names unique inside one zip: "a.png", "a.png" -> "a.png", "a-2.png". */
export function uniqueNames(names: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    if (count === 1) return name;
    const dot = name.lastIndexOf('.');
    return dot > 0 ? `${name.slice(0, dot)}-${count}${name.slice(dot)}` : `${name}-${count}`;
  });
}

/** Moves the item at `index` up (-1) or down (+1). Returns a new list; out-of-range moves change nothing. */
export function moveItem<T>(list: readonly T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  const next = [...list];
  if (index < 0 || index >= next.length || target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function removeItem<T>(list: readonly T[], index: number): T[] {
  return list.filter((_, i) => i !== index);
}
