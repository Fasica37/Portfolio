import { TestBed } from '@angular/core/testing';
import { AboutComponent } from './about';

describe('AboutComponent', () => {
  it('links the Upwork profile next to the rating, opening in a new tab safely', async () => {
    await TestBed.configureTestingModule({ imports: [AboutComponent] }).compileComponents();
    const fixture = TestBed.createComponent(AboutComponent);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>(
      'a[href*="upwork.com"]',
    )!;

    expect(link).toBeTruthy();
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('does not repeat the headline download numbers', async () => {
    await TestBed.configureTestingModule({ imports: [AboutComponent] }).compileComponents();
    const fixture = TestBed.createComponent(AboutComponent);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('50,000');
  });
});
