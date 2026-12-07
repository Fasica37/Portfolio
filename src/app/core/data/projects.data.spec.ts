import { PROJECTS } from './projects.data';
import { projectVideos } from '../models/project.helpers';

describe('PROJECTS data', () => {
  it('has unique ids', () => {
    const ids = PROJECTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has unique descriptions', () => {
    const descriptions = PROJECTS.map((p) => p.description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('uses asset paths without spaces', () => {
    for (const p of PROJECTS) {
      if (p.thumbnailUrl) expect(p.thumbnailUrl).not.toContain(' ');
      for (const v of projectVideos(p)) expect(v.url).not.toContain(' ');
    }
  });

  it('gives every featured project an image (it gets a full card)', () => {
    for (const p of PROJECTS.filter((p) => p.isFeatured)) {
      expect(p.thumbnailUrl, p.id).toBeTruthy();
    }
  });

  it('lists featured projects before the compact ones', () => {
    const flags = PROJECTS.map((p) => p.isFeatured);
    expect(flags).toEqual([...flags].sort((a, b) => Number(b) - Number(a)));
  });

  it('uses clean store links without tracking parameters', () => {
    for (const p of PROJECTS) {
      for (const url of [p.appStoreUrl, p.playStoreUrl, p.webUrl]) {
        if (url) expect(url).not.toContain('pcampaignid');
      }
    }
  });

  it('only gives a project screenshots if it also has a thumbnail to fall back on', () => {
    for (const p of PROJECTS.filter((p) => p.screenshots?.length)) {
      expect(p.thumbnailUrl, p.id).toBeTruthy();
    }
  });

  it('does not use the same screenshot twice within a project', () => {
    for (const p of PROJECTS.filter((p) => p.screenshots)) {
      expect(new Set(p.screenshots).size, p.id).toBe(p.screenshots!.length);
    }
  });

  it('only shows headline numbers on featured projects', () => {
    for (const p of PROJECTS.filter((p) => p.metric)) {
      expect(p.isFeatured, p.id).toBe(true);
    }
  });

  it('only uses https store links', () => {
    for (const p of PROJECTS) {
      for (const url of [p.appStoreUrl, p.playStoreUrl]) {
        if (url) expect(url.startsWith('https://')).toBe(true);
      }
    }
  });
});
