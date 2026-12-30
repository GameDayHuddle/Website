import Script from "next/script";

// Doug, 29 Dec 2026: the Google tag on every public marketing page, so the site's page views
// reach the GA4 Web stream G-VFF4LEDMT5. The container below carries that destination, so the
// measurement ID is configured in Google's own settings, never a second time here: a second
// `config` for it would count every page view twice.
//
// It is rendered once, by the root layout every page shares. The site's links are plain links,
// so each page is a full load that loads the tag once and sends one page view. The forwarding
// pages and the 404 page the export writes by hand (scripts/export-github-pages.mjs) do not
// carry it, so a forwarded visit is counted once, on the page it lands on, when that page is on this site.
//
// The site has no cookie banner or consent setting, so there is none for the tag to read. This
// tag belongs to www.gamedayhuddle.com only; the platform at app.gamedayhuddle.com never loads it.
export const GOOGLE_TAG_ID = "GTM-PPFV9WSC";

const bootstrap = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GOOGLE_TAG_ID}');`;

export function GoogleTag() {
  return (
    <>
      <Script id="google-tag-loader" strategy="afterInteractive" async src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}`} />
      <Script id="google-tag" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: bootstrap }} />
    </>
  );
}
