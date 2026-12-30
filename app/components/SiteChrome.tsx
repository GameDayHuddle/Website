import { APP_URL, DEMO_URL, SUPPORT_EMAIL } from "./links";

// The redesign's header and footer, for the one page this app renders. The other 24 pages get
// theirs from nav() and footer() in site/build.py; this is the same markup, link for link, and
// tests/rendered-html.test.mjs fails if the two ever differ.

const platform = [
  ["registration", "Online registration"],
  ["messaging", "Team messaging"],
  ["scheduling", "Schedules & leagues"],
  ["fundraising", "Fundraising"],
  ["management", "Organization management"],
  ["tournaments", "Tournaments & events"],
] as const;

const sports = [
  ["tackle-football", "Tackle football"],
  ["flag-football", "Flag football"],
  ["baseball", "Baseball"],
  ["softball", "Softball"],
  ["basketball", "Basketball"],
  ["soccer", "Soccer"],
  ["hockey", "Hockey"],
  ["cheer", "Cheerleading"],
  ["lacrosse", "Lacrosse"],
  ["volleyball", "Volleyball"],
  ["wrestling", "Wrestling"],
  ["other", "Other sports"],
] as const;

function Logo() {
  return (
    <a className="brand" href="/">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/badge.png" alt="" width={237} height={192} />
      <span>GameDay<em> Huddle</em></span>
    </a>
  );
}

export function SiteHeader() {
  return (
    <header className="top">
      <div className="container nav">
        <Logo />
        <nav className="navlinks" aria-label="Main navigation">
          <a href="/">Home</a>
          <div className="dropdown">
            <a href="/platform.html">Platform</a>
            <div className="drop">
              {platform.map(([slug, name]) => <a key={slug} href={`/platform/${slug}.html`}>{name}</a>)}
            </div>
          </div>
          <div className="dropdown">
            <a href="/sports.html">Sports</a>
            <div className="drop">
              <a href="/sports.html">All sports</a>
              {sports.map(([slug, name]) => <a key={slug} href={`/sports/${slug}.html`}>{name}</a>)}
            </div>
          </div>
          <a href="/features.html">Features</a>
          <a href="/pricing.html">Pricing</a>
          <a href="/resources.html">Resources</a>
        </nav>
        <div className="nav-actions">
          <a className="signin" href={`${APP_URL}/`}>Sign In</a>
          <a className="btn" href={DEMO_URL}>Book a Demo</a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footgrid">
          <div>
            <Logo />
            <p>One platform for youth sports organizations, volunteers, coaches and families.</p>
          </div>
          <div>
            <h4>Platform</h4>
            {platform.map(([slug, name]) => <a key={slug} href={`/platform/${slug}.html`}>{name}</a>)}
          </div>
          <div>
            <h4>Get started</h4>
            <a href="/sports.html">Explore sports</a>
            <a href="/features.html">Feature comparison</a>
            <a href="/pricing.html">Pricing</a>
            <a href={DEMO_URL}>Book a demo</a>
            <a href={`${APP_URL}/`}>Sign in</a>
          </div>
          <div>
            <h4>Resources</h4>
            <a href={`${APP_URL}/support`}>Support</a>
            <a href={`${APP_URL}/privacy`}>Privacy policy</a>
            <a href={`${APP_URL}/terms`}>Terms of service</a>
            <a href={`${APP_URL}/delete-account`}>Delete account</a>
            <a href={`mailto:${SUPPORT_EMAIL}`}>Contact us</a>
          </div>
        </div>
        <div className="copyright">© 2026 GameDay Huddle LLC</div>
      </div>
    </footer>
  );
}
