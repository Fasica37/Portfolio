import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ApiClient } from '../../core/services/api-client';
import { AccessComponent } from './access';

describe('AccessComponent', () => {
  async function setup(response: unknown | Error) {
    await TestBed.configureTestingModule({
      imports: [AccessComponent],
      providers: [
        {
          provide: ApiClient,
          useValue: {
            get: vi
              .fn()
              .mockImplementation(() =>
                response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
              ),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ token: 'tok_en-123' }) } },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccessComponent);
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the documents the link opens, with view and download links that carry the token', async () => {
    const el = await setup({
      name: 'Sam',
      expiresAt: '2030-01-01T00:00:00.000Z',
      documents: [
        {
          id: 'doc1',
          title: 'Angular certification',
          description: '',
          filename: 'cert.pdf',
          size: 2048,
        },
      ],
    });
    expect(el.textContent).toContain('Hello, Sam');
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('.doc a')).map((a) =>
      a.getAttribute('href'),
    );
    expect(hrefs).toEqual([
      '/api/access/tok_en-123/documents/doc1?inline=1',
      '/api/access/tok_en-123/documents/doc1',
    ]);
  });

  it('explains what to do when the link is not valid', async () => {
    const el = await setup(new Error('404'));
    expect(el.textContent).toContain("This link doesn't work");
    expect(el.querySelector('a[href^="mailto:"]')).toBeTruthy();
  });

  it('is not indexed by search engines', async () => {
    await setup(new Error('404'));
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain(
      'noindex',
    );
  });
});
