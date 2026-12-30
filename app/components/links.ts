// The platform lives at app.gamedayhuddle.com; this site only points at it (PROJECT-NOTES,
// 1–2 Oct 2026, "the web address"). Every link that leaves the marketing site is here.
export const APP_URL = "https://app.gamedayhuddle.com";
export const SUPPORT_EMAIL = "support@gamedayhuddle.com";
export const DEMO_EMAIL = "doug@gamedayhuddle.com";
// Doug, 14 Nov 2026: Book a Demo is the contact form, which the platform's own server emails
// to him (DEMO_EMAIL is the address a failed send offers instead). 29 Dec 2026: the redesign's
// pages link to it by its full address (BOOK in site/build.py), so the header and footer here do too.
export const DEMO_URL = "https://www.gamedayhuddle.com/book-a-demo/";
// Doug, 14 Nov 2026 ("the email didn't go out"): production answered this route only from the
// platform's release, so until then the form posted to the platform's dev server (platform
// docs/demo-request.md DR-12). 15 Nov 2026: the release is on production, which answers the route
// and allows this site's origin, so the form posts to production again.
export const DEMO_REQUEST_URL = "https://api.gamedayhuddle.com/public/demo-requests";
