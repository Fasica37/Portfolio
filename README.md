# Fasica Zewdie: Portfolio

Personal portfolio built with Angular 21, server-side rendering and a small Express server.
Live at <https://fasica-zewdie-portfolio.vercel.app>.

## Commands

| Command                                                | What it does                               |
| ------------------------------------------------------ | ------------------------------------------ |
| `npm start`                                            | Dev server at <http://localhost:4200>      |
| `npm run build`                                        | Production build into `dist/`              |
| `npm test`                                             | Unit tests (Vitest + jsdom)                |
| `npm run serve:ssr:fasica-zewdie-portfolio`            | Run the built SSR server (port `4000`, or `$PORT`) |
| `npm run check:assets`                                 | Fail if a referenced image, video or the CV is missing; warn about heavy media |
| `npm run compress:videos`                              | Shrink the demo videos (needs `brew install ffmpeg`) |

## Project layout

```
src/styles.css                 # design tokens (colours, type, spacing) + shared classes
src/app/
  core/
    data/                      # projects, experience, profile: all the site's content
    models/                    # TypeScript interfaces
    services/project.service.ts
  features/
    home/                      # one component per section:
      hero/ about/ experience/ work/ skills-education/ contact/
    not-found/                 # 404 page (served with a real HTTP 404)
  shared/
    components/                # header, footer, project dialog, project links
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
- Corners stay sharp (`--radius: 2px`) and there are no gradients, glass or drop shadows. Keep it
  that way when adding things.
- Text colours are checked for 4.5:1 contrast on the paper colour.

## Where the content lives

| What                          | File                                         |
| ----------------------------- | -------------------------------------------- |
| Projects                      | `src/app/core/data/projects.data.ts`         |
| Work history                  | `src/app/core/data/experience.data.ts`       |
| Skills, education, contact, CV link | `src/app/core/data/profile.data.ts`    |
| CV download                   | `src/assets/Fasica-Zewdie-CV.pdf` (replace the file) |

Keep these in sync with the CV. Store links are copied from it.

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
4. Optional demo video in `src/assets/videos/`, set as `videoUrl`. For several (say desktop and phone),
   use `videos: [{ label, url, poster }]`: the dialog gets a switch, and small screens start with the
   one labelled "Phone". It only loads when someone clicks
   "Watch the demo". **Keep videos under about 5 MB**: compress to 720p H.264 first, for example
   `ffmpeg -i in.mp4 -vf scale=-2:720 -c:v libx264 -crf 28 -preset slow -movflags +faststart -c:a aac -b:a 96k out.mp4`.
5. Run `npm run check:assets`. It fails if a referenced file is missing and warns about heavy media.
   For videos, run `npm run compress:videos` first.

## Social card and favicon

- `src/assets/images/og-image.jpg` (1200x630) is the preview shown when the link is shared. Its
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
