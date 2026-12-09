#!/usr/bin/env node
/**
 * Builds the "complete profile" document for AI assistants: npm run profile:build
 *
 * It fills the hand-written template in private-documents/ai-profile/profile-template.md with
 * facts taken straight from the site's data files (skills, experience bullets, projects, store
 * links), so the two never disagree, then writes a Markdown copy and a PDF next to it.
 * The template and the results contain personal details, so they stay in the git-ignored
 * private-documents/ folder.
 *
 * The PDF is made with Google Chrome (set CHROME_PATH if it is somewhere else).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { marked } from 'marked';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const DIR = 'private-documents/ai-profile';
const TEMPLATE = join(DIR, 'profile-template.md');
const OUT = join(DIR, 'fasica-zewdie-complete-profile');

function load(name) {
  const source = readFileSync(`src/app/core/data/${name}.data.ts`, 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: 'commonjs' } }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', js)(module, module.exports, require);
  return module.exports;
}

const { PROJECTS } = load('projects');
const { EXPERIENCE } = load('experience');
const { SKILL_GROUPS, SPECIALTIES } = load('profile');

if (!existsSync(TEMPLATE)) {
  console.error(`Missing ${TEMPLATE}. It holds the hand-written text of the profile.`);
  process.exit(1);
}

/* ---------- data-driven blocks ---------- */

/** "My Role:\n...\n\n- a\n- b" in the site's plain-text format -> Markdown. */
function describeToMarkdown(text) {
  const out = [];
  for (const chunk of text.split(/\n{2,}/)) {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    if (lines[0].endsWith(':') && lines[0].length <= 40)
      out.push(`**${lines.shift().slice(0, -1)}**`);
    const list = lines.filter((l) => l.startsWith('- '));
    const rest = lines.filter((l) => !l.startsWith('- '));
    if (rest.length) out.push(rest.join(' '));
    if (list.length) out.push(list.map((l) => `- ${l.slice(2)}`).join('\n'));
  }
  return out.join('\n\n');
}

function status(p) {
  const where = [];
  if (p.playStoreUrl) where.push('Google Play');
  if (p.appStoreUrl) where.push('the App Store');
  if (p.webUrl) where.push('the web');
  const live = where.length
    ? `Published on ${where.length > 1 ? where.slice(0, -1).join(', ') + ' and ' + where[where.length - 1] : where[0]}`
    : 'No public store listing recorded';
  return p.metric ? `${live}. ${p.metric.value} ${p.metric.label}.` : `${live}.`;
}

function projectsBlock() {
  return PROJECTS.map((p, i) => {
    const lines = [
      `### 7.${i + 1} ${p.title}`,
      '',
      `- **Status:** ${status(p)}`,
      `- **Technologies:** ${p.techStack.join(', ')}`,
      `- **Summary:** ${p.description}`,
    ];
    if (p.proof) lines.push(`- **Evidence:** ${p.proof.label}.`);
    const story = p.longDescription ? describeToMarkdown(p.longDescription) : '';
    return lines.join('\n') + (story ? `\n\n${story}` : '') + '\n';
  }).join('\n');
}

function skillsBlock() {
  const core = new Set(SPECIALTIES);
  return (
    SKILL_GROUPS.map(
      (g) => `- **${g.title}:** ${g.skills.map((s) => (core.has(s) ? `**${s}**` : s)).join(', ')}`,
    ).join('\n') + `\n\n(Bold = his specialities: ${SPECIALTIES.join(', ')}.)`
  );
}

function bullets(company) {
  const job = EXPERIENCE.find((j) => j.company === company);
  if (!job) throw new Error(`No job called "${company}" in experience.data.ts`);
  return job.highlights.map((h) => `  - ${h}`).join('\n');
}

function statsBlock() {
  const play = PROJECTS.filter((p) => p.playStoreUrl).length;
  const store = PROJECTS.filter((p) => p.appStoreUrl).length;
  const web = PROJECTS.filter((p) => p.webUrl).length;
  const flutterFlow = PROJECTS.filter((p) => p.techStack.includes('FlutterFlow')).length;
  const big = PROJECTS.filter((p) => p.metric && /^\d{2},/.test(p.metric.value)).map(
    (p) => `${p.title.replace(/\s*\(.*\)/, '')} ${p.metric.value} ${p.metric.label}`,
  );
  return [
    `- **${PROJECTS.length} projects** (${PROJECTS.length - flutterFlow} in Flutter, ${flutterFlow} in FlutterFlow): **${play} listed on Google Play**, **${store} on the App Store**, ${web} with a live web version.`,
    `- **Downloads:** ${big.join('; ')}.`,
    '- **Upwork:** Top Rated, 100% Job Success, 12 jobs, 1,362 hours, 5.0-star feedback on the completed jobs shown on his profile.',
    '- **Education:** BSc Software Engineering, AASTU, CGPA 3.67 / 4.00, Best Capstone Project Award.',
    '- **Leadership:** Tech Lead at Prophecius Technologies; Lead Mobile & Backend Engineer at Ethio Clicks; mentor of interns.',
    '- **Recognition:** 2nd Place at the Google Developers Group Hackathon 2023; Certificate of Appreciation from Awra Delivery.',
  ].join('\n');
}

function linksBlock() {
  const rows = PROJECTS.map(
    (p) => `| ${p.title} | ${p.playStoreUrl ?? ''} | ${p.appStoreUrl ?? ''} | ${p.webUrl ?? ''} |`,
  );
  return ['| Project | Google Play | App Store | Web |', '|---|---|---|---|', ...rows].join('\n');
}

let md = readFileSync(TEMPLATE, 'utf8')
  .replaceAll(
    '{{DATE}}',
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  )
  .replaceAll('{{STATS}}', statsBlock())
  .replaceAll('{{SKILLS}}', skillsBlock())
  .replaceAll('{{PROJECTS}}', projectsBlock())
  .replaceAll('{{LINKS}}', linksBlock())
  .replace(/\{\{BULLETS:([^}]+)\}\}/g, (_, company) => bullets(company.trim()));

const leftover = md.match(/\{\{[^}]+\}\}/g);
if (leftover) {
  console.error(`Unfilled placeholders: ${[...new Set(leftover)].join(', ')}`);
  process.exit(1);
}

writeFileSync(`${OUT}.md`, md);
console.log(`Wrote ${OUT}.md (${md.split(/\s+/).length.toLocaleString()} words)`);

/* ---------- PDF ---------- */

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
let body = marked.parse(md, { gfm: true });
const toc = [];
body = body.replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, text) => {
  const id = slug(text);
  if (level === '2') toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
  return `<h${level} id="${id}">${text}</h${level}>`;
});
const tocHtml = `<nav class="toc"><h2 class="toc__title">Contents</h2><ol>${toc
  .filter((t) => !/^how to use|^at a glance$/i.test(t.text) || true)
  .map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`)
  .join('')}</ol></nav>`;
// put the contents list after the first horizontal rule (under the title block)
body = body.replace('<hr>', `<hr>${tocHtml}`);

const css = `
  @page { size: A4; margin: 18mm 17mm 20mm; @bottom-center { content: counter(page) " / " counter(pages); font: 8pt Helvetica, Arial, sans-serif; color: #777; } }
  * { box-sizing: border-box; }
  body { font: 10pt/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1b1a17; margin: 0; }
  h1 { font-size: 24pt; line-height: 1.15; margin: 0 0 4pt; color: #14382b; letter-spacing: -0.01em; }
  h2 { font-size: 15pt; margin: 20pt 0 6pt; padding-bottom: 3pt; color: #1d5c46; border-bottom: 1.5pt solid #1d5c46; break-after: avoid; }
  h3 { font-size: 11.5pt; margin: 14pt 0 4pt; color: #14382b; break-after: avoid; }
  p { margin: 0 0 6pt; orphans: 3; widows: 3; }
  ul, ol { margin: 0 0 7pt; padding-left: 15pt; }
  li { margin: 0 0 2.5pt; break-inside: avoid; }
  li > ul { margin-top: 2.5pt; }
  strong { color: #000; }
  a { color: #1d5c46; text-decoration: none; word-break: break-all; }
  hr { border: 0; border-top: 0.75pt solid #cfc8b8; margin: 12pt 0; }
  table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 9pt; break-inside: auto; }
  th, td { text-align: left; vertical-align: top; padding: 4pt 6pt; border: 0.5pt solid #cfc8b8; }
  tr { break-inside: avoid; }
  th { background: #efe9da; }
  td:first-child { width: 26%; }
  em { color: #444; }
  .toc { background: #f6f2e9; border: 0.75pt solid #cfc8b8; padding: 8pt 12pt; margin: 10pt 0 6pt; break-inside: avoid; }
  .toc h2 { font-size: 11pt; margin: 0 0 4pt; border: 0; padding: 0; }
  .toc ol { columns: 2; column-gap: 24pt; margin: 0; padding-left: 0; list-style: none; font-size: 9.5pt; }
  .toc a { color: #1b1a17; word-break: normal; }
`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fasica Zewdie: Complete Professional Profile</title><style>${css}</style></head><body>${body}</body></html>`;

const chrome =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(chrome)) {
  console.warn(
    `Chrome not found at ${chrome}. The Markdown copy was written; set CHROME_PATH to make the PDF.`,
  );
  process.exit(0);
}
const work = mkdtempSync(join(tmpdir(), 'ai-profile-'));
try {
  const page = join(work, 'profile.html');
  writeFileSync(page, html);
  const result = spawnSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-pdf-header-footer',
      `--user-data-dir=${join(work, 'chrome')}`,
      `--print-to-pdf=${resolve(`${OUT}.pdf`)}`,
      pathToFileURL(page).href,
    ],
    { encoding: 'utf8' },
  );
  if (!existsSync(`${OUT}.pdf`)) {
    console.error('Chrome did not produce a PDF.', result.stderr);
    process.exit(1);
  }
  console.log(`Wrote ${OUT}.pdf`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
