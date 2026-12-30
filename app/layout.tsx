import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./demo.css";
import { GoogleTag } from "./components/GoogleTag";

// 29 Dec 2026: the public pages are the approved redesign, written as plain HTML by
// site/build.py. This app now renders one page only, Book a Demo, because its form is the one
// part of the site that needs React. It wears the redesign's own stylesheet, header and footer
// (app/components/SiteChrome.tsx), so the two halves of the site read as one.

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const description = "Tell us about your team and we’ll show you GameDay Huddle.";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "www.gamedayhuddle.com";
  const protocol = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return {
    metadataBase: new URL(`${protocol}://${host}`),
    title: { default: "GameDay Huddle", template: "%s | GameDay Huddle" },
    description,
    applicationName: "GameDay Huddle",
    robots: { index: true, follow: true, "max-image-preview": "large" },
    icons: { icon: "/assets/badge.png", apple: "/apple-icon.png" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US">
      <head>
        {/* The redesign's stylesheet, the same file every other page links. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/assets/style.css" />
      </head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
        <GoogleTag />
      </body>
    </html>
  );
}
