# GameDay Huddle website

The marketing site at **www.gamedayhuddle.com**, published to GitHub Pages.

The platform itself lives at **app.gamedayhuddle.com** (the `GameDayHuddle/Platform` repository).
This site only links to it: Sign In, Support, the privacy policy, the terms and account deletion
are all the platform's own pages. Keeping the two apart keeps this site's scripts off the origin
where parents pay and enter children's details.

## The redesign (29 December 2026)

The public pages are the approved redesign Doug handed over on 29 December 2026: 24 pages
(home, platform and its six pages, sports and its twelve pages, features, pricing, resources).
The handoff is kept as `site/CLAUDE_HANDOFF.md`. Its rule is that the design is published exactly
as approved: no change to its words, prices, pictures or navigation.

- `site/build.py` and `site/seo_content.py` are the design's own source, unchanged. `build.py`
  writes the 24 pages as plain HTML into `site/dist/`. Python 3, standard library only.
- `site/dist/assets/` holds the design's stylesheet, script, logo and pictures, unchanged.
- `site/SOURCE_SHA256SUMS.txt` lists the approved files' checksums. The tests rebuild the pages
  and compare, so a change to the design shows up as a failed test. When Doug approves a new
  version of the design, replace the files in `site/` and this list together.

The pages name their prices, as the design does. That replaces the earlier rulings that kept
price figures off this site (4 October 2026) and then allowed a single one (14 November 2026).

`scripts/export-github-pages.mjs` adds what the design does not carry:

1. **The Google tag** (below), put into every page after `build.py` has written it.
2. **Book a Demo** at `/book-a-demo/`. It is the one page the app in `app/` still renders,
   because its form posts to the platform's server (`DEMO_REQUEST_URL` in
   `app/components/links.ts`), which emails Doug. The page wears the design's stylesheet, header
   and footer (`app/components/SiteChrome.tsx`); only the form's own styles are in `app/demo.css`.
3. **The old addresses.** GitHub Pages cannot send a 301 redirect of its own, so each retired
   address (`/about`, `/demo`, `/download`, `/signup`, `/contact`, `/login`, `/account`, `/admin`,
   `/privacy`, `/terms`, `/pricing/`) is a small page that sends the browser on at once and names the new
   address as its canonical. `/sports/` and
   `/platform/` forward to their overview pages.
4. **Search.** The export runs `build.py` in its public form (`GDH_PUBLIC_SITE=1`), so pages say
   `index,follow` and `robots.txt` names the sitemap. Book a Demo is added to the sitemap, and
   its title, description and canonical are moved into its `<head>`.

The old one-page site (25 October to 29 December 2026) is in git history.

## The Google tag (29 December 2026)

Every page loads the Google tag `GTM-PPFV9WSC` once, so page views reach the site's GA4 Web
stream. The ID is in `app/components/GoogleTag.tsx`: the app's root layout renders it on Book a
Demo, and the export reads the same ID and writes Google's snippet into the head of the design's
24 pages. The GA4 destination is set inside that container, in Google's settings, and is never
configured a second time in this code. The forwarding pages and the 404 page carry no tag. The
site has no cookie banner or consent setting. The tag is this site's only; the platform at
app.gamedayhuddle.com does not load it.

## Demo requests in Google Analytics (30 December 2026)

When the platform's server accepts a demo request, Book a Demo sends one GA4 event through the
same Google tag: `generate_lead` with `lead_type: "book_demo"`. The code is in
`app/components/DemoForm.tsx`.

- It is sent once, after the thanks message has replaced the form. It is not sent on page load,
  on a click of Submit, when the form stops for a missing field, when the send fails, or for a
  request the hidden trap field marks as a bot.
- It carries no name, email, phone number, organization, sport, state or message.
- The tag's own `form_start` event (GA4 enhanced measurement) is separate: it says a visitor
  began to fill the form in, not that a request was accepted. In testing the tag sent no
  `form_submit` for this form. Count leads by `generate_lead` only.
- To count it as a conversion, mark `generate_lead` as a key event in the GA4 property
  (Admin, Data display, Events). To split leads by kind in reports, register `lead_type` as an
  event-scoped custom dimension (Admin, Data display, Custom definitions).

## Local development

Requires Node.js 22.13 or newer and Python 3.

```bash
npm install
npm run export:pages
npm run preview:pages
```

`export:pages` writes exactly what GitHub Pages will serve into `pages-out/`, and
`preview:pages` serves it at `http://127.0.0.1:4173`. `npm run dev` runs only the app, so it
shows Book a Demo without the design's stylesheet; use the preview to see the site.

## Validation

```bash
npm test
npm run lint
```

`npm test` exports the site and then checks `pages-out/`: the design is the approved one byte
for byte, every page can be indexed, every link resolves, the Google tag is on each page once,
Book a Demo is the working form, and the old addresses forward.

## Hosting

Every push to `main` builds the export (`npm run export:pages`) and deploys it to GitHub Pages
(`.github/workflows/pages.yml`), on the custom domain `www.gamedayhuddle.com`. To roll back,
revert the merge on `main`; the push republishes the previous site.

The Cloudflare worker, D1 schema and `drizzle/` migrations are the toolchain the site was first
generated with; the build still runs through them, but nothing on the site uses a database.
