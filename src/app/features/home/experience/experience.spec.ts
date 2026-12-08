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
    const proofs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.job__proof a'),
    );
    const certificate = proofs.find(
      (a) =>
        a.getAttribute('href') ===
        'assets/images/proof/awra-delivery-certificate-of-appreciation.webp',
    );

    expect(certificate).toBeTruthy();
    for (const a of proofs) expect(a.getAttribute('rel')).toContain('noopener');
  });

  it('links the Upwork profile as proof of the freelance role', async () => {
    await TestBed.configureTestingModule({ imports: [ExperienceComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExperienceComponent);
    await fixture.whenStable();
    const hrefs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.job__proof a'),
    ).map((a) => a.getAttribute('href'));

    expect(hrefs).toContain('https://www.upwork.com/freelancers/~01a0d5c26fa1e7b168');
  });

  it('has at least one highlight for every job', () => {
    for (const job of EXPERIENCE) {
      expect(job.highlights.length, job.company).toBeGreaterThan(0);
    }
  });

  it('shows a logo for each company and letters when there is none', async () => {
    await TestBed.configureTestingModule({ imports: [ExperienceComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExperienceComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('img.job__logo').length).toBe(
      EXPERIENCE.filter((j) => j.logo).length,
    );
    expect(el.querySelector('.job__logo--letters')!.textContent!.trim()).toBe('BS');
  });

  it('shows the letters that back up each role, and every proof link opens safely in a new tab', async () => {
    await TestBed.configureTestingModule({ imports: [ExperienceComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ExperienceComponent);
    await fixture.whenStable();
    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.job__proof a'),
    );
    const hrefs = links.map((a) => a.getAttribute('href'));

    expect(hrefs).toContain('assets/images/proof/ethio-clicks-experience-letter.webp');
    expect(hrefs).toContain('assets/images/proof/bete-semay-experience-letter.webp');
    expect(hrefs).toContain('assets/images/proof/upwork-profile-screenshot.webp');
    for (const a of links) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toContain('noopener');
    }
  });

  it('does not claim more completed contracts than the Upwork profile shows', () => {
    const upwork = EXPERIENCE.find((j) => j.company === 'Upwork')!;
    expect(upwork.highlights.join(' ')).not.toContain('12+ completed');
  });
});
