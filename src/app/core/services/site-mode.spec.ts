import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { SiteMode } from './site-mode';

@Component({ standalone: true, template: '' })
class Blank {}

describe('SiteMode', () => {
  const setup = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'portfolio', component: Blank },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return { mode: TestBed.inject(SiteMode), router, meta: TestBed.inject(Meta) };
  };

  it('is off on the normal site', async () => {
    const { mode } = await setup('/');
    expect(mode.contactFree()).toBe(false);
  });

  it('is on at /portfolio, also with a query or hash', async () => {
    for (const url of ['/portfolio', '/portfolio?ref=upwork', '/portfolio#about']) {
      TestBed.resetTestingModule();
      const { mode } = await setup(url);
      expect(mode.contactFree()).toBe(true);
    }
  });

  it('hides only the proofs that show contact details, and only on /portfolio', async () => {
    const letter = { label: 'Letter', url: 'a.webp', hasContactInfo: true };
    const clean = { label: 'Certificate', url: 'b.webp' };
    const { mode } = await setup('/portfolio');
    expect(mode.proof(letter)).toBeNull();
    expect(mode.proof(clean)).toBe(clean);
    expect(mode.proofs([letter, clean])).toEqual([clean]);

    TestBed.resetTestingModule();
    const full = await setup('/');
    expect(full.mode.proof(letter)).toBe(letter);
  });

  it('keeps the contact-free page out of search results, and only that page', async () => {
    const { meta, router } = await setup('/portfolio');
    expect(meta.getTag("name='robots'")?.content).toContain('noindex');
    await router.navigateByUrl('/');
    expect(meta.getTag("name='robots'")).toBeNull();
  });

  it('reads the path from a URL', () => {
    expect(SiteMode.pathOf('/portfolio/')).toBe('/portfolio');
    expect(SiteMode.pathOf('')).toBe('/');
    expect(SiteMode.pathOf('/?x=1')).toBe('/');
  });
});
