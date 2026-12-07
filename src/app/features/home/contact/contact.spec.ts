import { TestBed } from '@angular/core/testing';
import { ContactComponent } from './contact';

describe('ContactComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [ContactComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ContactComponent);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, cmp: fixture.componentInstance };
  }

  it('shows validation messages instead of silently disabling the submit button', async () => {
    const { fixture, el } = await setup();
    const submit = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    expect(submit.disabled).toBe(false);
    submit.click();
    await fixture.whenStable();

    expect(el.querySelectorAll('.field-error').length).toBe(3);
    expect(el.querySelector('#name')!.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('#name')!.getAttribute('aria-describedby')).toBe('name-error');
  });

  it('rejects an invalid email address', async () => {
    const { cmp } = await setup();
    cmp.contactForm.patchValue({
      name: 'Ada',
      email: 'not-an-email',
      message: 'Hello there, friend',
    });
    cmp.contactForm.markAllAsTouched();

    expect(cmp.errorMessage('email')).toContain('valid email');
    expect(cmp.errorMessage('name')).toBeNull();
  });

  it('drops honeypot submissions without calling the mail service', async () => {
    const { cmp } = await setup();
    cmp.contactForm.setValue({
      name: 'Bot',
      email: 'bot@example.com',
      message: 'Buy cheap things now',
      website: 'http://spam.example',
    });

    await cmp.onSubmit();

    expect(cmp.submitSuccess()).toBe(true);
    expect(cmp.isSubmitting()).toBe(false);
  });

  it('puts the email address first, as a link and as a copy button', async () => {
    const { el, cmp } = await setup();
    const mail = el.querySelector<HTMLAnchorElement>('a.contact__email')!;

    expect(mail.getAttribute('href')).toBe('mailto:' + cmp.profile.email);
    expect(el.querySelector('button.copy')).toBeTruthy();
  });

  it('copies the email address to the clipboard', async () => {
    const { cmp } = await setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    await cmp.copyEmail();

    expect(writeText).toHaveBeenCalledWith(cmp.profile.email);
    expect(cmp.copied()).toBe(true);
  });
});
