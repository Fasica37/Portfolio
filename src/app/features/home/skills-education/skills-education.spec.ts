import { TestBed } from '@angular/core/testing';
import { SkillsEducationComponent } from './skills-education';
import { SKILL_GROUPS } from '../../../core/data/profile.data';

describe('SkillsEducationComponent', () => {
  it('renders every skill group, the degree and the achievements', async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsEducationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SkillsEducationComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    for (const group of SKILL_GROUPS) {
      expect(el.textContent).toContain(group.title);
    }
    expect(el.textContent).toContain('Software Engineering');
    expect(el.textContent).toContain('Best Capstone Project Award');
    expect(el.querySelector('.points a')!.getAttribute('rel')).toContain('noopener');
  });

  it('puts the specialities in bold and nothing else', async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsEducationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SkillsEducationComponent);
    await fixture.whenStable();
    const core = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('li.core')).map(
      (li) => li.textContent!.trim(),
    );

    expect(core).toEqual(expect.arrayContaining(['Flutter', 'Dart', 'C#', '.NET Core']));
    expect(core).not.toContain('Git');
  });

  it('shows the university logo and the logos behind each recognition', async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsEducationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SkillsEducationComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.edu img.logo')).toBeTruthy();
    expect(el.querySelectorAll('.points img.logo').length).toBeGreaterThanOrEqual(2);
    for (const img of Array.from(el.querySelectorAll('img.logo'))) {
      expect(img.getAttribute('alt')).toBe('');
    }
  });

  it('links the capstone letter, the training certificate and the volunteering letter', async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsEducationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SkillsEducationComponent);
    await fixture.whenStable();
    const hrefs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
        'a[href*="proof/"]',
      ),
    ).map((a) => a.getAttribute('href'));

    expect(hrefs).toEqual([
      'assets/images/proof/aastu-capstone-recommendation-letter.webp',
      'assets/images/proof/orange-digital-center-angular-training-certificate.webp',
      'assets/images/proof/don-bosco-volunteer-letter.webp',
    ]);
  });

  it('describes the Orange course as training with a certificate of attendance, not a certification', async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsEducationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SkillsEducationComponent);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent!;

    expect(text).toContain('certificate of attendance');
    expect(text).not.toContain('Angular Framework Certification');
  });

  it('does not publish the degree certificate: it offers a copy on request instead', async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsEducationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SkillsEducationComponent);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('.edu a')!;

    expect(link.getAttribute('href')).toBe('#documents');
    expect(link.textContent).toContain('request a copy');
    expect(link.getAttribute('target')).toBeNull();
    expect((fixture.nativeElement as HTMLElement).innerHTML).not.toContain(
      'degree-certificate.webp',
    );
  });
});
