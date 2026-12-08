import { TestBed } from '@angular/core/testing';
import { ApiClient } from '../../../core/services/api-client';
import { DocumentsAvailability } from '../../../core/services/documents-availability';
import { DocumentsComponent } from './documents';

describe('DocumentsComponent', () => {
  async function setup(response: unknown | Error) {
    const post = vi.fn().mockResolvedValue({ ok: true });
    const api = {
      get: vi
        .fn()
        .mockImplementation(() =>
          response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
        ),
      post,
    };
    await TestBed.configureTestingModule({
      imports: [DocumentsComponent],
      providers: [{ provide: ApiClient, useValue: api }],
    }).compileComponents();
    const fixture = TestBed.createComponent(DocumentsComponent);
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    return {
      fixture,
      el: fixture.nativeElement as HTMLElement,
      post,
      cmp: fixture.componentInstance,
    };
  }

  it('shows nothing when no documents are listed', async () => {
    const { el } = await setup({ documents: [] });
    expect(el.querySelector('section')).toBeNull();
  });

  it('shows nothing when the API cannot be reached', async () => {
    const { el } = await setup(new Error('offline'));
    expect(el.querySelector('section')).toBeNull();
  });

  it('lists the documents and asks for a choice before sending', async () => {
    const { fixture, el, post, cmp } = await setup({
      documents: [{ id: 'abc123', title: 'Angular certification', description: 'Orange' }],
    });
    expect(el.querySelector('#documents')).toBeTruthy();
    expect(el.textContent).toContain('Angular certification');

    cmp.form.patchValue({ name: 'Sam', email: 'sam@corp.com' });
    await cmp.submit();
    fixture.detectChanges();

    expect(post).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Please choose at least one document.');
  });

  it('sends the request with the chosen documents', async () => {
    const { fixture, el, post, cmp } = await setup({
      documents: [{ id: 'abc123', title: 'Angular certification', description: '' }],
    });
    cmp.toggle('abc123');
    cmp.form.patchValue({ name: 'Sam', email: 'sam@corp.com', message: 'Hello' });
    await cmp.submit();
    fixture.detectChanges();

    expect(post).toHaveBeenCalledWith(
      '/public/requests',
      expect.objectContaining({ name: 'Sam', email: 'sam@corp.com', documentIds: ['abc123'] }),
    );
    expect(el.textContent).toContain('Request sent.');
  });

  it('tells the rest of the page whether the request form is there', async () => {
    await setup({ documents: [{ id: 'a', title: 'T', description: '' }] });
    expect(TestBed.inject(DocumentsAvailability).available()).toBe(true);
  });

  it('reports no request form when nothing is listed', async () => {
    await setup({ documents: [] });
    expect(TestBed.inject(DocumentsAvailability).available()).toBe(false);
  });
});
