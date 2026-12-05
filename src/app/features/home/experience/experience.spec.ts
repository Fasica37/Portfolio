import { TestBed } from '@angular/core/testing';
import { ExperienceComponent } from './experience';
import { EXPERIENCE } from '../../../core/data/experience.data';

describe('ExperienceComponent', () => {
  it('renders one entry per job with its period and highlights', async () => {
    await TestBed.configureTestingModule({ imports: [ExperienceComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExperienceComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('section#experience')).toBeTruthy();
    expect(el.querySelectorAll('li.job').length).toBe(EXPERIENCE.length);
    expect(el.textContent).toContain('Ethio Clicks');
    expect(el.textContent).toContain('Jul 2021 – Present');
  });

  it('marks only the current roles with a live indicator', async () => {
    await TestBed.configureTestingModule({ imports: [ExperienceComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExperienceComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.job__now').length).toBe(
      EXPERIENCE.filter((j) => j.period.includes('Present')).length,
    );
  });

  it('links the Awra certificate as proof of the role', async () => {
    await TestBed.configureTestingModule({ imports: [ExperienceComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExperienceComponent);
    await fixture.whenStable();
    const proof = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('.job__proof a')!;

    expect(proof.getAttribute('href')).toBe('assets/images/awra-certificate.webp');
    expect(proof.getAttribute('rel')).toContain('noopener');
  });

  it('has at least one highlight for every job', () => {
    for (const job of EXPERIENCE) {
      expect(job.highlights.length, job.company).toBeGreaterThan(0);
    }
  });
});
