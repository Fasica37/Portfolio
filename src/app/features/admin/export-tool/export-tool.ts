import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ApiClient } from '../../../core/services/api-client';
import {
  IMAGE_FORMATS,
  ImageFormat,
  kindOf,
  moveItem,
  removeItem,
  slugify,
  swapExtension,
  uniqueNames,
} from '../../../core/utils/file-kinds';
import { QUALITY, Quality } from '../../../core/utils/image-convert';
import { Margin, Orientation, PageSize } from '../../../core/utils/pdf-builder';
import { formatBytes, saveBlob, zipAndSave } from '../../../core/utils/zip-download';
import { AssetFile, Doc } from '../admin.models';
import {
  buildCatalog,
  CatalogItem,
  friendlyTitle,
  GROUPS,
  Group,
  matches,
  SOURCE_LABELS,
} from './catalog';

/** A catalog entry that is on the list, plus the file itself when it came from this computer. */
interface Item extends CatalogItem {
  file?: File;
}

type Mode = 'pdf' | 'separate';
type SeparateFormat = ImageFormat | 'pdf';

const MAX_SAVE_BYTES = 4 * 1000 * 1000;

/**
 * Pick some documents or images, put them in order, and get one PDF (or each file converted to
 * PDF, PNG, JPG or WebP). Everything happens in the browser. The result is only stored if you
 * press "Save to library".
 */
@Component({
  selector: 'app-export-tool',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './export-tool.html',
  styleUrl: './export-tool.css',
})
export class ExportToolComponent {
  private readonly api = inject(ApiClient);

  readonly documents = input.required<readonly Doc[]>();
  /** The files published on the site (from the asset manifest). */
  readonly siteFiles = input<readonly AssetFile[]>([]);
  /** Tells the admin page a new document was saved, so it can reload its lists. */
  readonly saved = output<string>();

  readonly items = signal<Item[]>([]);
  readonly group = signal<Group>('documents');
  readonly query = signal('');
  readonly mode = signal<Mode>('pdf');
  readonly separateFormat = signal<SeparateFormat>('pdf');
  readonly pageSize = signal<PageSize>('a4');
  readonly orientation = signal<Orientation>('auto');
  readonly margin = signal<Margin>('small');
  readonly quality = signal<Quality>('balanced');
  readonly filename = signal('documents');

  readonly busy = signal(false);
  readonly progress = signal('');
  readonly message = signal('');
  readonly error = signal('');

  protected readonly imageFormats = IMAGE_FORMATS;
  protected readonly qualities = Object.entries(QUALITY).map(([id, value]) => ({
    id: id as Quality,
    label: value.label,
  }));
  protected readonly formatBytes = formatBytes;
  protected readonly groups = GROUPS;
  protected readonly sourceLabels = SOURCE_LABELS;

  /** Everything that could go into a PDF: private library plus the files on the site. */
  readonly catalog = computed(() => buildCatalog(this.documents(), this.siteFiles()));

  /** What the grid shows for the chosen group and search. */
  readonly visible = computed(() =>
    this.catalog().filter((item) => matches(item, this.group(), this.query())),
  );

  /** How many items each group would show, for the numbers on the filter buttons. */
  readonly counts = computed(() => {
    const out = {} as Record<Group, number>;
    for (const g of GROUPS)
      out[g.id] = this.catalog().filter((item) => matches(item, g.id, '')).length;
    return out;
  });

  /** Position (1, 2, 3 ...) of an item in the list, or 0 when it is not chosen. */
  readonly positions = computed(() => new Map(this.items().map((item, i) => [item.key, i + 1])));

  readonly hasPdfInput = computed(() => this.items().some((i) => i.kind === 'pdf'));
  readonly onlyImagesCanBeConverted = computed(
    () => this.mode() === 'separate' && this.separateFormat() !== 'pdf' && this.hasPdfInput(),
  );

  /* ----- choosing and ordering ----- */

  setGroup(group: Group): void {
    this.group.set(group);
  }

  setQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Clicking a picture adds it to the end of the list; clicking it again takes it off. */
  toggle(item: CatalogItem): void {
    this.items.update((list) => {
      const at = list.findIndex((i) => i.key === item.key);
      return at >= 0 ? removeItem(list, at) : [...list, item];
    });
    this.reset();
  }

  addAllVisible(): void {
    const chosen = new Set(this.items().map((i) => i.key));
    this.items.update((list) => [
      ...list,
      ...this.visible().filter((item) => !chosen.has(item.key)),
    ]);
    this.reset();
  }

  addLocalFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const accepted = files.filter((f) => kindOf(f.name) !== 'other');
    this.items.update((list) => [
      ...list,
      ...accepted.map((file, i) => ({
        key: `local:${Date.now()}-${list.length + i}`,
        title: friendlyTitle(file.name),
        fileName: file.name,
        size: file.size,
        kind: kindOf(file.name) as 'image' | 'pdf',
        source: 'local' as const,
        file,
      })),
    ]);
    if (accepted.length < files.length)
      this.error.set('Only images and PDFs can be added; other files were skipped.');
    else this.reset();
    input.value = '';
  }

  move(index: number, delta: -1 | 1): void {
    this.items.update((list) => moveItem(list, index, delta));
  }

  remove(index: number): void {
    this.items.update((list) => removeItem(list, index));
  }

  clear(): void {
    this.items.set([]);
    this.reset();
  }

  private reset(): void {
    this.error.set('');
    this.message.set('');
  }

  /* ----- settings ----- */

  select<T extends string>(target: { set(value: T): void }, event: Event): void {
    target.set((event.target as HTMLSelectElement).value as T);
  }

  setFilename(event: Event): void {
    this.filename.set((event.target as HTMLInputElement).value);
  }

  /* ----- making the file ----- */

  private async blobFor(item: Item): Promise<Blob> {
    if (item.file) return item.file;
    const response = await fetch(item.url!, { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Could not load "${item.title}" (${response.status}).`);
    return response.blob();
  }

  private pdfOptions() {
    return {
      pageSize: this.pageSize(),
      orientation: this.orientation(),
      margin: this.margin(),
      quality: this.quality(),
      title: this.filename().trim() || 'Documents',
    };
  }

  /** The text before ".pdf": tidy, with a safe fallback. */
  private baseName(): string {
    return slugify(this.filename());
  }

  private async loadAll(items: readonly Item[]): Promise<{ name: string; blob: Blob }[]> {
    const out: { name: string; blob: Blob }[] = [];
    for (const [index, item] of items.entries()) {
      this.progress.set(`Reading ${index + 1} of ${items.length}…`);
      out.push({ name: item.fileName, blob: await this.blobFor(item) });
    }
    return out;
  }

  async download(): Promise<void> {
    await this.run(async () => {
      if (this.mode() === 'pdf') {
        const pdf = await this.makeCombinedPdf();
        const name = `${this.baseName()}.pdf`;
        saveBlob(pdf, name);
        this.message.set(`Downloaded ${name} (${formatBytes(pdf.size)}).`);
      } else {
        await this.downloadSeparately();
      }
    });
  }

  async saveToLibrary(): Promise<void> {
    await this.run(async () => {
      const pdf = await this.makeCombinedPdf();
      if (pdf.size > MAX_SAVE_BYTES) {
        throw new Error(
          `The PDF is ${formatBytes(pdf.size)}, over the 4 MB limit for saving. Choose "Small file" quality and try again.`,
        );
      }
      const name = `${this.baseName()}.pdf`;
      const form = new FormData();
      form.set('file', new File([pdf], name, { type: 'application/pdf' }));
      form.set('title', this.filename().trim() || 'Documents');
      form.set(
        'description',
        `Made from ${this.items().length} file${this.items().length === 1 ? '' : 's'}.`,
      );
      form.set('requestable', 'false');
      await this.api.post('/admin/documents', form);
      this.message.set(
        `Saved "${name}" (${formatBytes(pdf.size)}) to your documents. It is not listed on the site.`,
      );
      this.saved.emit(name);
    });
  }

  private async makeCombinedPdf(): Promise<Blob> {
    const sources = await this.loadAll(this.items());
    this.progress.set('Building the PDF…');
    const { buildPdf } = await import('../../../core/utils/pdf-builder');
    const bytes = await buildPdf(sources, this.pdfOptions());
    return new Blob([bytes as BlobPart], { type: 'application/pdf' });
  }

  private async downloadSeparately(): Promise<void> {
    const format = this.separateFormat();
    const items = this.items();
    const results: { name: string; blob: Blob }[] = [];
    const skipped: string[] = [];
    const { buildPdf } = await import('../../../core/utils/pdf-builder');
    const { convertImage } = await import('../../../core/utils/image-convert');

    for (const [index, item] of items.entries()) {
      this.progress.set(`Converting ${index + 1} of ${items.length}…`);
      const blob = await this.blobFor(item);
      if (format === 'pdf') {
        const bytes = await buildPdf([{ name: item.fileName, blob }], this.pdfOptions());
        results.push({
          name: swapExtension(item.fileName, 'pdf'),
          blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
        });
      } else if (item.kind === 'image') {
        results.push({
          name: swapExtension(item.fileName, format),
          blob: await convertImage(blob, format, this.quality()),
        });
      } else {
        skipped.push(item.title);
      }
    }
    if (!results.length)
      throw new Error('Nothing could be converted. A PDF cannot be turned into an image here.');

    const names = uniqueNames(results.map((r) => r.name));
    if (results.length === 1) {
      saveBlob(results[0].blob, names[0]);
    } else {
      const files = await Promise.all(
        results.map(async (r, i) => ({
          name: names[i],
          data: new Uint8Array(await r.blob.arrayBuffer()),
        })),
      );
      await zipAndSave(files, `${this.baseName()}-${format}.zip`);
    }
    const label = format === 'pdf' ? 'PDF' : format.toUpperCase();
    this.message.set(
      `Converted ${results.length} file${results.length === 1 ? '' : 's'} to ${label}.` +
        (skipped.length ? ` Skipped (PDFs cannot become images): ${skipped.join(', ')}.` : ''),
    );
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.busy()) return;
    if (!this.items().length) {
      this.error.set('Add at least one file first.');
      return;
    }
    this.busy.set(true);
    this.reset();
    try {
      await action();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      this.progress.set('');
      this.busy.set(false);
    }
  }
}
