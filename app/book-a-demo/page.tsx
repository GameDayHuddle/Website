import type { Metadata } from "next";
import { DemoForm } from "../components/DemoForm";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const origin = "https://www.gamedayhuddle.com";
const url = `${origin}/book-a-demo/`;
const social = `${origin}/assets/social-preview.jpg`;
const title = "Book a Demo";
const description = "Tell us about your team and we’ll show you GameDay Huddle.";

export const metadata: Metadata = {
  // The layout's template adds " | GameDay Huddle".
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    siteName: "GameDay Huddle",
    locale: "en_US",
    title: `${title} | GameDay Huddle`,
    description,
    url,
    images: [{ url: social, width: 1200, height: 800, alt: "Youth sports athletes gathered around their coach" }],
  },
  twitter: { card: "summary_large_image", title: `${title} | GameDay Huddle`, description, images: [social] },
};

// The same shape of structured data site/build.py gives the other pages.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: "GameDay Huddle",
      legalName: "GameDay Huddle LLC",
      url: `${origin}/`,
      logo: `${origin}/assets/badge.png`,
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "support@gamedayhuddle.com" },
    },
    {
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      name: "GameDay Huddle",
      url: `${origin}/`,
      publisher: { "@id": `${origin}/#organization` },
      inLanguage: "en-US",
    },
    {
      "@type": "ContactPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": `${origin}/#website` },
      publisher: { "@id": `${origin}/#organization` },
      inLanguage: "en-US",
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: title, item: url },
      ],
    },
  ],
};

export default function BookADemo() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main id="main-content">
        <section className="pagehero" aria-labelledby="demo-title">
          <div className="container">
            <div className="eyebrow">Book a demo</div>
            <h1 id="demo-title">Tell us about your team.</h1>
            <p>{description}</p>
          </div>
        </section>
        <section className="section tinted">
          <div className="container">
            <DemoForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
