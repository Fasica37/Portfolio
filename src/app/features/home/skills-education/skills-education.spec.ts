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
});
