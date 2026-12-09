# Fasica Zewdie: Portfolio

Personal portfolio built with Angular 21, server-side rendering and a small Express server.
Live at <https://fasica-zewdie-portfolio.vercel.app>.

## Commands

| Command                                     | What it does                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------ |
| `npm start`                                 | Dev server at <http://localhost:4200>                                          |
| `npm run build`                             | Production build into `dist/`                                                  |
| `npm test`                                  | Unit tests (Vitest + jsdom)                                                    |
| `npm run serve:ssr:fasica-zewdie-portfolio` | Run the built SSR server (port `4000`, or `$PORT`)                             |
| `npm run check:assets`                      | Fail if a referenced image, video or the CV is missing; warn about heavy media |
| `npm run compress:videos`                   | Shrink the demo videos (needs `brew install ffmpeg`)                           |

## Project layout

```
src/styles.css                 # design tokens (colours, type, spacing) + shared classes
src/api/                       # private-documents API (admin login, requests, links, storage)
api/[...path].ts               # Vercel entry for the API
src/app/
  core/
    data/                      # projects, experience, profile: all the site's content
    models/                    # TypeScript interfaces
    services/project.service.ts
  features/
    home/                      # one component per section:
      hero/ about/ experience/ work-explorer/ work/ skills-education/ contact/
    not-found/                 # 404 page (served with a real HTTP 404)
  shared/
    components/                # header, footer, project dialog, project media tile, project links
    directives/reveal.ts       # scroll-reveal, used on the featured projects only
src/server.ts                  # Express server: security headers + cache policy
public/                        # robots.txt, sitemap.xml, favicon, Google verification
design/                        # reference mock-up, plus the HTML sources of the social card and favicon (not published)
scripts/check-assets.mjs       # npm run check:assets
```

## Design

A warm paper page with dark ink, one green accent and one highlighter yellow. Headings are
Young Serif, text is Instrument Sans, and dates and tech stacks use IBM Plex Mono. The Amharic
greeting uses Noto Serif Ethiopic, subset to its three letters. Fonts come from Google Fonts and
are inlined at build time, so the first build needs network access.

- Change colours, fonts and spacing in the `:root` block of `src/styles.css`. Nothing else
  hard-codes them.
- There is a dark theme: the `:root[data-theme='dark']` block just below it. It follows the visitor's
  system setting, and the header toggle saves their choice. A small script in `index.html` applies it
  before the first paint so there is no flash. Project tints are mixed into the page colour
  (`--tile-strength`), so new projects need no dark-theme work.
- Corners stay sharp (`--radius: 2px`) and there are no gradients, glass or drop shadows. Keep it
  that way when adding things.
- Text colours are checked for 4.5:1 contrast on the paper colour.

## Work section layouts

`src/app/features/home/home.ts` has a one-line switch:

```ts
readonly workLayout: 'explorer' | 'stack' = 'explorer';
```

- `explorer` (default): an index of every project on the left and one project on a stage on the
  right. On phones the index becomes a horizontal strip. Arrow keys, Home and End move through it.
  All projects stay in the page (hidden ones are `[hidden]`), so nothing depends on JavaScript to be
  indexed.
- `stack`: the older layout with every featured project stacked, then an "Also built" list.

Both use the shared `project-media` tile and the same project dialog.

## Where the content lives

| What                                | File                                                           |
| ----------------------------------- | -------------------------------------------------------------- |
| Projects                            | `src/app/core/data/projects.data.ts`                           |
| Work history                        | `src/app/core/data/experience.data.ts`                         |
| Skills, education, contact, CV link | `src/app/core/data/profile.data.ts`                            |
| CV download                         | `src/assets/documents/fasica-zewdie-cv.pdf` (replace the file) |

Company logos for the Experience section are square WebP files in `src/assets/images/companies/`,
set as `logo` on a job. A job without one shows its initials.

Proof documents (letters, certificates, screenshots) shown as links on the site live in
`src/assets/images/proof/` as compressed WebP, one file per document, named for what it is. They are
**public**. Set them as `proofs` on a job in `experience.data.ts`, as `proof` on an education,
recognition, volunteering or project entry. Keep the full-resolution originals in
`private-documents/originals/`.

Keep these in sync with the CV. Store links are copied from it.

In `profile.data.ts`, `SPECIALTIES` decides which skills are shown in bold. Project descriptions use
plain text: a short line ending in `:` becomes a heading in the dialog and lines starting with `- `
become a list.

## Assets: where files go and how they are named

```
src/assets/
  documents/      fasica-zewdie-cv.pdf              the downloadable CV
  images/
    brand/        og-image.jpg                      social-share card
    profile/      portrait.webp, portrait.jpg
    companies/    <company>.webp                    logos for Experience, Education, Recognition
    proof/        <what-it-is>.webp                 public proof shown on the site (e.g. the Awra certificate)
    projects/<project-id>/   icon.webp, screen-1.webp ... (or named screens: home.webp, map.webp)
  videos/<project-id>/       demo.mp4 (or desktop.mp4 / phone.mp4)
  asset-manifest.json        generated by `npm run build`; the admin "Site assets" list
private-documents/           git-ignored, NOT part of the site: passport, certificates, letters
```

Rules (checked by `npm run check:assets`, which also runs before every `npm run build`):

- Lowercase words separated by hyphens, for files and folders: `aastu-university-transcript.jpg`.
  No spaces, capitals, underscores or `.jpeg` (use `.jpg`).
- One folder per project, named with the project's `id`.
- Everything under `src/` and `public/` is **published**. A file that looks like a personal document
  (passport, birth certificate, transcript, a `certificates/` folder, ...) fails the check and the
  build. Keep those in `private-documents/` and upload them through `/admin`.
- The check also reports files that nothing refers to, and heavy images or videos.

## Making a PDF from several documents

`/admin`, tab **Make a file**. Every file you have is shown as a picture, private and public together
(a label says which): your private library, plus the CV, letters and certificates on the site, company
logos and project images. Filter by group or search by name, click pictures to add them (the number
on a picture is its page order), reorder with the arrows, then download **one PDF**, or convert **each
file** to PDF, PNG, JPG or WebP (several files come as one zip). Page size, orientation, margins and
quality are adjustable. **Save to library** stores the PDF as a new private document (4 MB limit).
It all runs in your browser; nothing is uploaded unless you save. Visitors with a private link also
get a "Download as PDF" button on scans.

### Getting your private documents into the library without uploading one by one

Put them in `private-documents/` (see its README), then:

1. In Vercel open Storage, your Blob store, the **.env.local** tab, and copy only the
   `BLOB_READ_WRITE_TOKEN=...` line into a file named `.env.local` in this folder (git-ignored).
   Treat it like a password: it can read and write your private storage.
2. `npm run documents:import -- --dry-run` shows what would be added.
3. `npm run documents:import` uploads it (it asks first). Everything is stored privately and unlisted.
   Passport, ID and birth certificate are skipped unless you add `--include-identity`; the `originals/`
   folder and anything over 4 MB are skipped with a reason; running it twice adds nothing twice.

Without a token in `.env.local` the command writes to a local test store (`.data/`) and nothing goes online.

## Adding a project

1. Add an entry to `src/app/core/data/projects.data.ts`. Featured projects come first.
2. Images go in `src/assets/images/projects/` as **WebP**. Convert with
   `cwebp -q 80 input.png -o name.webp`. Then pick how it is shown:
   - **Logo or app icon:** set `thumbnailUrl`, plus `tint` (the logo's own background colour, so it
     blends into the tile). Use `fit: 'cover'` for photos and gradients that should fill the tile.
   - **Real app screens:** set `screenshots` to portrait images (about 460 to 640 px wide) and a soft
     `tint` for the tile. The card shows the first two; the detail dialog shows all of them. Crop out
     the phone status bar (`cwebp -crop 0 <top> <width> <height> in.png -o out.webp` is exact), and
     leave out screens that show other people's usernames or personal data. Optionally set `icon` to
     the app icon, which is shown small next to the title.
     For an app that also runs as a website, put a wide desktop screenshot first, a phone screen
     second, and set `screensLayout: 'desktop-phone'`. With a `videoUrl` and more than two screens,
     the dialog shows the video first and the extra screens below it.
   - **No image yet:** leave `isFeatured: false` and it appears in the "Also built" index.
3. `metric: { value: '50,000+', label: 'downloads' }` shows a big number. Only use figures you can
   back up.
4. Optional demo video in `src/assets/videos/<project-id>/demo.mp4`, set as `videoUrl`. For several (say desktop and phone),
   use `videos: [{ label, url, poster }]`: the dialog gets a switch, and small screens start with the
   one labelled "Phone". It only loads when someone clicks
   "Watch the demo". **Keep videos under about 5 MB**: compress to 720p H.264 first, for example
   `ffmpeg -i in.mp4 -vf scale=-2:720 -c:v libx264 -crf 28 -preset slow -movflags +faststart -c:a aac -b:a 96k out.mp4`.
5. Run `npm run check:assets`. It fails if a referenced file is missing and warns about heavy media.
   For videos, run `npm run compress:videos` first.

## Private documents and the admin area

Certificates and other personal documents are **not** part of the public site. They live in a
private Vercel Blob store (no public address), and a visitor gets a document only through a
personal link that you approve.

- **Visitors:** the "Certificates on request" section lists the documents you mark as listed.
  They fill a short form; you get an email (via EmailJS) and the request appears in `/admin`.
- **You:** `/admin` signs you in with **Google** (only the one address in `ADMIN_EMAIL` is accepted),
  or optionally with a password plus an authenticator code. There you approve or deny requests
  (each approval creates a link that expires in 3 to 90 days), share a link without a request,
  revoke links, upload and download documents, see who opened what, and download every site
  asset (images, videos, CV) as one zip.
- **Code:** the API is `src/api/` (one `Request` in, `Response` out). Vercel runs it as a
  function (`api/[...path].ts`); `src/server.ts` mounts the same code for local development.
  Google sign-in is the standard server-side authorization-code flow with PKCE, state and nonce;
  the ID token is fetched directly from Google and must name exactly the owner's verified email.
  The optional password login uses an scrypt hash plus a TOTP code (replay-protected). Both end in
  a signed HttpOnly session cookie (8 h). Login attempts are rate-limited and every write checks
  the origin. Link tokens are 256-bit and only their hash is stored. Uploads are limited to PDF,
  PNG, JPG, WebP and DOCX, 4 MB (the Vercel function limit).

### One-time setup

1. **Create the storage.** Vercel dashboard, your project, Storage, Create, **Blob**, choose
   **Private**, connect it to the project (tick "Add a read-write token env var"). This adds
   `BLOB_READ_WRITE_TOKEN`.
2. **Create a Google sign-in client** (free, no card). In https://console.cloud.google.com create a
   project, open **Google Auth Platform**, set up **Branding** (app name, your email), set
   **Audience** to External and add **your own Google address as a test user**, then **Clients**,
   **Create client**, type **Web application**. Under **Authorized redirect URIs** add
   `https://<your site>/api/admin/google/callback` (and `http://localhost:4200/api/admin/google/callback`
   for local work). Copy the **Client ID** and **Client secret** (the secret is shown once).
3. **Generate the other values.** Run `npm run admin:setup`. It asks for your email and prints
   `ADMIN_EMAIL` and `SESSION_SECRET`. (Answer "y" to the backup question only if you also want a
   password + authenticator-code login.)
4. **Add the variables** in Vercel, Settings, Environment Variables (Production):
   `ADMIN_EMAIL`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   (plus `ADMIN_PASSWORD_HASH` and `ADMIN_TOTP_SECRET` if you chose the backup login). Redeploy.
5. **Check it:** open `https://<your site>/api/admin/session`. It should answer
   `{"configured":true,"signedIn":false,"methods":{"google":true,...}}`. Then open `/admin` and click
   **Sign in with Google**.

Turn on 2-Step Verification (a passkey is best) on that Google account: it is now what protects
your documents. To sign every session out at once, add an env variable `SESSION_VERSION` and
change its value. For local development run `npm run admin:setup -- --write` (saves `.env.local`,
git-ignored); with no Blob token the data is kept in `.data/` (also git-ignored).

`npm run build` also refreshes `src/assets/asset-manifest.json`, the file list behind the
"Site assets" download. `npm run check:assets` fails if it is out of date.

## A complete profile of you for AI assistants

`npm run profile:build` writes `private-documents/ai-profile/fasica-zewdie-complete-profile.pdf` (plus a `.md`
copy that pastes cleanly into chats). Give it to an AI for cover letters, bios or interview practice. The prose
lives in `private-documents/ai-profile/profile-template.md`; skills, experience, projects, counts and store
links are filled from the site's data files, so edit those and re-run. It contains your phone number and
transcript summary, so it stays in the git-ignored folder. To keep a copy in your private library (download it from `/admin` any time), run
`npm run documents:import`; after regenerating, run `npm run documents:import -- --replace`. The PDF needs Google Chrome (`CHROME_PATH` to override).

## A contact-free version for Upwork

Upwork does not allow contact details before a contract, so link `/portfolio` there instead of the home
page. It is the same page and code, with the email, phone-bearing CV, LinkedIn, GitHub, contact form and
the letters that print an organisation's phone or email hidden, and a "Message me on Upwork" button in
their place. It is kept out of search results. Which mode shows is decided by `SiteMode`
(`src/app/core/services/site-mode.ts`); mark a new letter with `hasContactInfo: true` in its `Proof` if it
shows a phone number or email. Do not attach the CV PDF to Upwork proposals either.

## Social card and favicon

- `src/assets/images/brand/og-image.jpg` (1200x630) is the preview shown when the link is shared. Its
  source is `design/og-card.html`: open it in Chrome at a 1200x630 window and screenshot it, then save
  as a JPEG.
- The favicon files in `public/` come from `design/favicon.html` (512x512 render, scaled down).
- Social networks cache previews. After changing the card, re-scrape it with the LinkedIn Post
  Inspector or the Facebook Sharing Debugger.

## Contact form

The form sends mail through [EmailJS](https://www.emailjs.com/). The IDs in `home.ts` are public by
design, so protect the form in the EmailJS dashboard: restrict **allowed origins** to your domain
and enable rate limiting. The template must use the variables `{{from_name}}`, `{{from_email}}`
and `{{message}}`. A hidden honeypot field filters out simple bots.

## Deployment notes

- `angular.json` → `security.allowedHosts` must list every hostname the server is reached on.
  Requests for hosts that are not listed fall back to client-side rendering. Add any staging or
  preview domains there.
- Unknown URLs return a real `404` from the Node server. On a purely static host, configure the
  host's own 404 handling.
- Fingerprinted build files are cached for 1 year; everything else for 1 day (see `src/server.ts`).
- Apple Silicon: if `ng build` complains about esbuild or rollup for the wrong platform, delete
  `node_modules` and run `npm install` again using an arm64 Node.js.
