export interface ZipEntry {
  /** Where the file goes inside the zip. */
  name: string;
  /** Where to fetch it from. */
  url: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Fetches the files one by one and saves them as a single zip. The zip is built in the
 * browser, so there is no server time limit. The files are already compressed (WebP, MP4,
 * PDF), so they are stored without further compression.
 */
export async function downloadZip(
  entries: readonly ZipEntry[],
  zipName: string,
  onProgress: (done: number, total: number) => void,
): Promise<void> {
  const { zipSync } = await import('fflate');
  const files: Record<string, [Uint8Array, { level: 0 }]> = {};
  onProgress(0, entries.length);
  for (const [index, entry] of entries.entries()) {
    const response = await fetch(entry.url, { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Could not download ${entry.name} (${response.status}).`);
    files[entry.name] = [new Uint8Array(await response.arrayBuffer()), { level: 0 }];
    onProgress(index + 1, entries.length);
  }
  const zipped = zipSync(files);
  saveBlob(new Blob([zipped as BlobPart], { type: 'application/zip' }), zipName);
}

export interface ZipFile {
  name: string;
  data: Uint8Array;
}

/** Saves files that are already in memory as one zip. */
export async function zipAndSave(files: readonly ZipFile[], zipName: string): Promise<void> {
  const { zipSync } = await import('fflate');
  const entries: Record<string, [Uint8Array, { level: 0 }]> = {};
  for (const file of files) entries[file.name] = [file.data, { level: 0 }];
  saveBlob(new Blob([zipSync(entries) as BlobPart], { type: 'application/zip' }), zipName);
}
