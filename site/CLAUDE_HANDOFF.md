# GameDay Huddle website redesign — Claude implementation handoff

## Prompt to give Claude

Replace the existing public **marketing website at www.gamedayhuddle.com** with the approved GameDay Huddle redesign supplied in the attached ZIP. This is an implementation request, not a design request. The ZIP contains the complete, exact 24-page approved design, source generator, SEO content, CSS, JavaScript, logo and image assets. Use those files as the visual and content source of truth. Reproduce it exactly; do not generate a new design, replace app graphics, change navigation, or simplify the feature tables.

Reference preview: https://gameday-huddle-redesign.gameday-hudd-4092.chatgpt.site/

## 1. Protect the current production system

- Inspect the existing marketing site's repository, hosting, build pipeline, routing, deployment configuration and current analytics implementation before editing. Make a backup or branch for rollback, then integrate the supplied files into the existing project. Follow the existing technology and hosting workflow rather than introducing a new framework without need.
- Change only the public marketing website. Preserve the working demo-request form at `/book-a-demo/`, its submissions, email delivery and lead-tracking flow. All existing app links must continue to point to `https://app.gamedayhuddle.com/`, including sign-in, support, privacy policy, terms, and account deletion.
- Preserve the existing Google Analytics 4 measurement ID, tracking configuration, consent handling if applicable, conversion events, tag manager, and existing advertising tags or verified-domain settings. The supplied redesign does not contain those production-specific configurations or credentials. Do not create a second GA4 property, duplicate event collection, or invent IDs; use the approved configuration already in the repository.
- Preserve working domains, DNS, certificates, Azure infrastructure, email, application and admin systems. Do not modify unrelated systems or replace the app, admin, or support portal.
- Check legacy marketing routes and existing indexed URLs. Keep active links working and add appropriate permanent redirects for retired URLs or changed routes without losing SEO value. Keep the existing booking route and all functionality.

## 2. Files supplied

| Path | Purpose |
|---|---|
| `dist/index.html` | Exact approved homepage |
| `dist/platform.html` and `dist/platform/` | Platform overview and six dedicated platform pages |
| `dist/sports.html` and `dist/sports/` | Sport directory and 12 sport pages |
| `dist/features.html` | Feature/pricing catalog, with filtering by sport |
| `dist/pricing.html` | Pricing page and interactive registration-cost calculator |
| `dist/resources.html` | Resources and existing app support links |
| `dist/assets/style.css` | Full approved responsive styling |
| `dist/assets/main.js` | Sport filtering, pricing calculator, screenshot zoom and supporting behavior |
| `dist/assets/` | All logo, photography, UI screenshots and WebP graphics used on the approved site |
| `dist/sitemap.xml`, `dist/robots.txt` | Search indexing configuration for the supplied build |
| `build.py` | Complete buildless HTML generation source; Python 3, standard library only |
| `seo_content.py` | Unique SEO metadata and sport-specific content |
| `SEO-LAUNCH.md` | Production indexing and migration checklist |

The ZIP's `dist/` is an exact snapshot of the approved **private preview** and matches source commit `04444f212b99558514155af7a7d0550eb44ac310` (published preview version 7). The preview-only hosting manifest and Git credentials are intentionally excluded; use the existing production hosting configuration.

## 3. Build and deployment

1. Extract the ZIP into a working directory and run commands from that directory, not the existing live hosting root.
2. For a private development/staging build, run:
   ```bash
   python3 build.py
   ```
   This produces (or refreshes) `dist/`. To review locally: `python3 -m http.server 8000 --directory dist`, then open http://localhost:8000/.
3. The static files can be hosted directly or integrated into the existing marketing site's static-output structure. Preserve the root-relative URL paths, asset URLs and responsive CSS. Do not remove the image assets when regenerating HTML.
4. The original preview deliberately includes `noindex,follow` so it does not compete with the live site. **Before the actual public-domain deployment**, generate the public output using:
   ```bash
   GDH_PUBLIC_SITE=1 GDH_CANONICAL_ORIGIN=https://www.gamedayhuddle.com python3 build.py
   ```
   For Windows PowerShell:
   ```powershell
   $env:GDH_PUBLIC_SITE = "1"
   $env:GDH_CANONICAL_ORIGIN = "https://www.gamedayhuddle.com"
   python build.py
   ```
   This keeps the same visual design while making the content eligible for indexing and writing the correct sitemap directive in robots.txt.
5. Integrate the existing demo form/backend and analytics instrumentation **after generation, or in a persistent template/build integration**, so rebuilding the HTML cannot silently remove them. Do not blindly overwrite the current hosting root or existing route files. Preserve any other required existing production-only assets/configuration.
6. Deploy through the existing production workflow once staging and launch checks pass. Confirm that the host serves the supplied `.html` routes; if the existing framework requires route adapters, implement them without changing the design or canonical URLs.

## 4. Approved website requirements

- Navigation: visible Home, Platform, Sports, Features, Pricing, Resources, Sign In and Book a Demo links. No hamburger-only Menu on mobile.
- Sports: tackle football, flag football, baseball, softball, basketball, soccer, hockey, cheerleading, lacrosse, volleyball, wrestling and custom sports.
- Each sport has two feature columns: standard features and sport-specific/coaching features. All listed standard features and specialized tools previously marked pricing-to-confirm are included at no additional cost. Planned features remain identified as planned.
- Pricing: $10 per paid athlete registration; $10 per team registration for tournaments; $10 per team registration for jamborees; proposed AI Scout reports $5 per report. The pricing calculator uses the $10 registration rate. Standard payment processing fees apply. No core subscription, setup fee or contract. Do not revert to earlier $5 athlete-registration pricing.
- Keep the existing approved baseball, football, cheer, program and event UI designs, illustrative app previews and image captions. Illustrative mockups are not production screenshots.
- Preserve the exact copy and content status in the supplied build. Later product feature changes are a separate task; do not invent capabilities or market unconfirmed planned tools as already available.
- Keep the approved navy/orange branding, typography, whitespace, page layout and responsive behavior.

## 5. Acceptance checklist

- All 24 marketing pages load, including each sport and platform subpage, with correct internal links and no missing assets.
- Main navigation is visible on desktop and mobile; verify 320px, 390px, tablet and desktop widths. Feature filters, screenshot enlargement and pricing calculator work.
- The demo CTA opens the existing functional form. Test form submission in the existing approved staging/test workflow; do not send fabricated production leads.
- Sign-in/support/privacy/terms/account-deletion links go to their existing app destinations.
- The analytics property is unchanged and page views and existing demo conversion events continue to work without duplicates. Validate using GA4 Realtime/DebugView according to the current implementation.
- Public HTML has unique title/description, one H1, correct canonical URLs on www.gamedayhuddle.com, Open Graph and structured data; XML sitemap and robots.txt are accessible. Private staging remains noindex. Public pages must **not** retain the preview noindex directive.
- Preserve previous indexed URLs where appropriate, verify redirects and check public HTTP status codes, mobile usability and performance.
- Confirm production site deployment and report any integration deviations, tests, known outstanding items and the rollback plan. Submit the production sitemap in the existing verified Google Search Console/Bing Webmaster Tools properties if authorized and available.

**Do not redesign the approved website.** The goal is to deploy the supplied build exactly, adapting only the integration required to preserve the existing live site's working functionality and analytics.
