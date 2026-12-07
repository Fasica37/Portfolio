import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { ApiClient, ApiError } from '../../core/services/api-client';
import { downloadZip, formatBytes, ZipEntry } from '../../core/utils/zip-download';

interface Doc {
  id: string;
  title: string;
  description: string;
  filename: string;
  size: number;
  contentType: string;
  requestable: boolean;
  createdAt: string;
}
interface RequestItem {
  id: string;
  name: string;
  email: string;
  organisation: string;
  message: string;
  documentIds: string[];
  status: 'pending' | 'approved' | 'denied';
  createdAt: string;
}
interface GrantItem {
  id: string;
  name: string;
  email: string;
  documentTitles: string[];
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  accessCount: number;
  lastAccessAt?: string;
  active: boolean;
}
interface LogItem {
  at: string;
  name: string;
  event: 'view' | 'download';
  documentTitle?: string;
}
interface AssetFile {
  path: string;
  size: number;
  kind: 'image' | 'video' | 'document' | 'other';
}

type Tab = 'requests' | 'links' | 'documents' | 'assets' | 'activity';
type Phase = 'loading' | 'unconfigured' | 'login' | 'ready';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class AdminComponent {
  private readonly api = inject(ApiClient);
  private readonly fb = inject(FormBuilder);

  readonly phase = signal<Phase>('loading');
  readonly methods = signal<{ google: boolean; password: boolean }>({
    google: false,
    password: true,
  });
  readonly tab = signal<Tab>('requests');
  readonly notice = signal('');
  readonly error = signal('');
  readonly busy = signal(false);

  readonly documents = signal<Doc[]>([]);
  readonly requests = signal<RequestItem[]>([]);
  readonly grants = signal<GrantItem[]>([]);
  readonly log = signal<LogItem[]>([]);
  readonly assets = signal<AssetFile[]>([]);
  /** The link just created. It is shown once: the server keeps only a hash of it. */
  readonly freshLink = signal<{ name: string; link: string; expiresAt: string } | null>(null);
  readonly zipProgress = signal<{ label: string; done: number; total: number } | null>(null);

  readonly pendingCount = computed(
    () => this.requests().filter((r) => r.status === 'pending').length,
  );
  readonly titles = computed(() => new Map(this.documents().map((d) => [d.id, d.title])));
  readonly assetGroups = computed(() => {
    const groups = new Map<string, AssetFile[]>();
    for (const file of this.assets())
      groups.set(file.kind, [...(groups.get(file.kind) ?? []), file]);
    return [...groups.entries()].map(([kind, files]) => ({
      kind,
      files,
      size: files.reduce((sum, f) => sum + f.size, 0),
    }));
  });

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    code: ['', [Validators.required, Validators.pattern(/^\s*\d{3}\s?\d{3}\s*$/)]],
  });

  readonly shareForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: [''],
    days: [14],
  });
  readonly shareDocs = signal<Set<string>>(new Set());

  readonly uploadForm = this.fb.nonNullable.group({
    title: [''],
    description: [''],
    requestable: [true],
  });
  readonly uploadFile = signal<File | null>(null);

  protected readonly formatBytes = formatBytes;

  constructor() {
    inject(Title).setTitle('Admin | Fasica Zewdie');
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
    afterNextRender(() => void this.start());
  }

  private async start(): Promise<void> {
    try {
      const session = await this.api.get<{
        configured: boolean;
        signedIn: boolean;
        methods?: { google: boolean; password: boolean };
      }>('/admin/session');
      if (session.methods) this.methods.set(session.methods);
      if (new URLSearchParams(window.location.search).get('error') === 'google') {
        this.error.set(
          "Google sign-in didn't work. Only the owner's Google account can sign in, and the sign-in must be finished within a few minutes.",
        );
        window.history.replaceState(null, '', window.location.pathname);
      }
      if (!session.configured) this.phase.set('unconfigured');
      else if (!session.signedIn) this.phase.set('login');
      else await this.enter();
    } catch {
      this.phase.set('login');
      this.error.set('The server could not be reached.');
    }
  }

  private async enter(): Promise<void> {
    this.phase.set('ready');
    await this.refresh();
    try {
      const manifest = await fetch('/assets/asset-manifest.json').then((r) => r.json());
      this.assets.set(manifest.files ?? []);
    } catch {
      this.assets.set([]);
    }
  }

  async refresh(): Promise<void> {
    try {
      const [docs, requests, grants, log] = await Promise.all([
        this.api.get<{ documents: Doc[] }>('/admin/documents'),
        this.api.get<{ requests: RequestItem[] }>('/admin/requests'),
        this.api.get<{ grants: GrantItem[] }>('/admin/grants'),
        this.api.get<{ log: LogItem[] }>('/admin/log'),
      ]);
      this.documents.set(docs.documents);
      this.requests.set(requests.requests);
      this.grants.set(grants.grants);
      this.log.set(log.log);
    } catch (error) {
      this.handle(error);
    }
  }

  private handle(error: unknown): void {
    if (error instanceof ApiError && error.status === 401 && this.phase() === 'ready') {
      this.phase.set('login');
      this.error.set('Your session ended. Please sign in again.');
      return;
    }
    this.error.set(error instanceof Error ? error.message : 'Something went wrong.');
  }

  private async run(action: () => Promise<void>, done = ''): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    try {
      await action();
      if (done) this.notice.set(done);
    } catch (error) {
      this.handle(error);
    } finally {
      this.busy.set(false);
    }
  }

  /* sign in / out */

  async signIn(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await this.api.post('/admin/login', this.loginForm.getRawValue());
      this.loginForm.reset();
      await this.enter();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not sign in.');
      this.loginForm.controls.code.reset();
    } finally {
      this.busy.set(false);
    }
  }

  async signOut(): Promise<void> {
    await this.api.post('/admin/logout').catch(() => undefined);
    this.documents.set([]);
    this.requests.set([]);
    this.grants.set([]);
    this.log.set([]);
    this.freshLink.set(null);
    this.phase.set('login');
  }

  /* requests */

  async approve(request: RequestItem, days: string): Promise<void> {
    await this.run(async () => {
      const result = await this.api.post<{ link: string; grant: { expiresAt: string } }>(
        `/admin/requests/${request.id}/approve`,
        { days: Number(days) },
      );
      this.freshLink.set({
        name: request.name,
        link: result.link,
        expiresAt: result.grant.expiresAt,
      });
      await this.refresh();
    });
  }

  async deny(request: RequestItem): Promise<void> {
    await this.run(async () => {
      await this.api.post(`/admin/requests/${request.id}/deny`);
      await this.refresh();
    }, `Denied the request from ${request.name}.`);
  }

  async removeRequest(request: RequestItem): Promise<void> {
    if (!confirm(`Delete the request from ${request.name}?`)) return;
    await this.run(async () => {
      await this.api.delete(`/admin/requests/${request.id}`);
      await this.refresh();
    });
  }

  /* links */

  toggleShareDoc(id: string): void {
    const next = new Set(this.shareDocs());
    if (!next.delete(id)) next.add(id);
    this.shareDocs.set(next);
  }

  async createLink(): Promise<void> {
    if (this.shareForm.invalid || !this.shareDocs().size) {
      this.shareForm.markAllAsTouched();
      this.error.set('Enter a name and choose at least one document.');
      return;
    }
    await this.run(async () => {
      const value = this.shareForm.getRawValue();
      const result = await this.api.post<{ link: string; grant: { expiresAt: string } }>(
        '/admin/grants',
        {
          name: value.name,
          email: value.email,
          days: Number(value.days),
          documentIds: [...this.shareDocs()],
        },
      );
      this.freshLink.set({
        name: value.name,
        link: result.link,
        expiresAt: result.grant.expiresAt,
      });
      this.shareForm.reset({ name: '', email: '', days: 14 });
      this.shareDocs.set(new Set());
      await this.refresh();
    });
  }

  async revoke(grant: GrantItem): Promise<void> {
    if (!confirm(`Revoke the link for ${grant.name}? It stops working immediately.`)) return;
    await this.run(async () => {
      await this.api.post(`/admin/grants/${grant.id}/revoke`);
      await this.refresh();
    }, `Revoked the link for ${grant.name}.`);
  }

  async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notice.set('Copied to the clipboard.');
    } catch {
      this.error.set('Could not copy. Select the link and copy it yourself.');
    }
  }

  /* documents */

  pickFile(event: Event): void {
    this.uploadFile.set((event.target as HTMLInputElement).files?.[0] ?? null);
  }

  async upload(input: HTMLInputElement): Promise<void> {
    const file = this.uploadFile();
    if (!file) {
      this.error.set('Choose a file first.');
      return;
    }
    await this.run(async () => {
      const value = this.uploadForm.getRawValue();
      const form = new FormData();
      form.set('file', file);
      form.set('title', value.title);
      form.set('description', value.description);
      form.set('requestable', String(value.requestable));
      await this.api.post('/admin/documents', form);
      this.uploadForm.reset({ title: '', description: '', requestable: true });
      this.uploadFile.set(null);
      input.value = '';
      await this.refresh();
    }, 'Uploaded.');
  }

  async setRequestable(doc: Doc, requestable: boolean): Promise<void> {
    await this.run(async () => {
      await this.api.patch(`/admin/documents/${doc.id}`, { requestable });
      await this.refresh();
    });
  }

  async removeDocument(doc: Doc): Promise<void> {
    if (!confirm(`Delete "${doc.title}"? Links that include it will stop showing it.`)) return;
    await this.run(async () => {
      await this.api.delete(`/admin/documents/${doc.id}`);
      await this.refresh();
    }, 'Deleted.');
  }

  docUrl(doc: Doc, inline: boolean): string {
    return `/api/admin/documents/${doc.id}/file${inline ? '?inline=1' : ''}`;
  }

  canPreview(doc: Doc): boolean {
    return /\.(pdf|png|jpe?g|webp)$/i.test(doc.filename);
  }

  /* zip downloads */

  async zipDocuments(): Promise<void> {
    const entries: ZipEntry[] = this.documents().map((d) => ({
      name: d.filename,
      url: this.docUrl(d, false),
    }));
    await this.zip(entries, 'documents.zip', 'documents');
  }

  async zipAssets(kind?: string): Promise<void> {
    const files = this.assets().filter((f) => !kind || f.kind === kind);
    const entries: ZipEntry[] = files.map((f) => ({
      name: f.path.replace(/^assets\//, ''),
      url: `/${f.path}`,
    }));
    await this.zip(
      entries,
      kind ? `portfolio-${kind}s.zip` : 'portfolio-assets.zip',
      kind ?? 'assets',
    );
  }

  private async zip(entries: ZipEntry[], name: string, label: string): Promise<void> {
    if (!entries.length) {
      this.error.set('There is nothing to download.');
      return;
    }
    await this.run(async () => {
      try {
        await downloadZip(entries, name, (done, total) =>
          this.zipProgress.set({ label, done, total }),
        );
      } finally {
        this.zipProgress.set(null);
      }
    }, `Downloaded ${name}.`);
  }
}
