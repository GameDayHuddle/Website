import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Builds exactly what GitHub Pages serves at www.gamedayhuddle.com, into pages-out/.
//
// 29 Dec 2026: the public pages are the approved redesign. site/build.py writes its 24 pages as
// plain HTML (Doug's handoff of 29 Dec 2026, kept beside it as site/CLAUDE_HANDOFF.md), and this
// script adds the three things the handoff says the design does not carry and must not lose:
//
//   1. the Google tag, put into every page here, after generation, so rebuilding the design
//      cannot drop it;
//   2. Book a Demo at /book-a-demo/, the one page still rendered by the app, because its form
//      posts to the platform's server;
//   3. the forwarding pages for the addresses the site used to have.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "pages-out");
const site = path.join(root, "site");
const origin = "https://www.gamedayhuddle.com";
const app = "https://app.gamedayhuddle.com";

// The addresses that are no longer pages. GitHub Pages cannot answer with a 301 of its own, so
// each one is a small page that sends the browser on at once (a zero-second refresh, which
// search engines read as a permanent move) and names the new address as its canonical.
//
// The first block is the tablet coaching app's, retired with it on 25 Oct 2026.
const retired = [
  // The old site answered /pricing/ (with the slash), and GitHub Pages serves pricing.html at
  // /pricing only without it, so the slash form needs its own forward.
  ["/pricing", "/pricing.html"],
  ["/about", "/"],
  ["/demo", "/book-a-demo/"],
  ["/download", "/"],
  ["/signup", "/"],
  ["/contact", "/book-a-demo/"],
  ["/login", app],
  ["/account", app],
  ["/admin", "/"],
  ["/privacy", `${app}/privacy`],
  ["/terms", `${app}/terms`],
  // The redesign has sports.html beside a sports/ folder, and the same for platform. A visitor
  // who types the folder's address gets the overview page instead of a 404.
  ["/sports", "/sports.html"],
  ["/platform", "/platform.html"],
];

// The one Google tag (app/components/GoogleTag.tsx holds the ID and the reasons). It is Google's
// own snippet. The container carries the GA4 destination, so no measurement ID is named here.
const tagSource = await readFile(path.join(root, "app/components/GoogleTag.tsx"), "utf8");
const tagId = tagSource.match(/GOOGLE_TAG_ID = "(GTM-[A-Z0-9]+)"/)?.[1];
if (!tagId) throw new Error("No Google tag ID in app/components/GoogleTag.tsx");
const googleTag = `<script async src="https://www.googletagmanager.com/gtag/js?id=${tagId}"></script><script>window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${tagId}');</script>`;

// 1. The redesign's pages, in their public form: indexable, with the sitemap named in robots.txt.
const python = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");
for (const entry of await readdir(path.join(site, "dist"))) {
  if (entry !== "assets") await rm(path.join(site, "dist", entry), { recursive: true, force: true });
}
execFileSync(python, ["build.py"], {
  cwd: site,
  stdio: "inherit",
  // PYTHONUTF8: build.py writes its pages in the system's encoding, which on Windows is not UTF-8.
  env: { ...process.env, GDH_PUBLIC_SITE: "1", GDH_CANONICAL_ORIGIN: origin, PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" },
});

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, "dist/client"), output, { recursive: true });
await cp(path.join(site, "dist"), output, { recursive: true });

const designPages = (await readdir(path.join(site, "dist"), { recursive: true }))
  .map((entry) => entry.replaceAll("\\", "/"))
  .filter((entry) => entry.endsWith(".html"))
  .sort();
if (designPages.length !== 24) throw new Error(`The design has 24 pages; build.py wrote ${designPages.length}`);

for (const page of designPages) {
  const html = await readFile(path.join(output, page), "utf8");
  if (html.includes("googletagmanager") || html.split("</head>").length !== 2) throw new Error(`Cannot add the Google tag to ${page}`);
  if (/noindex/i.test(html)) throw new Error(`${page} is still marked noindex`);
  await writeFile(path.join(output, page), html.replace("</head>", `${googleTag}</head>`), "utf8");
}
console.log(`Exported the design's ${designPages.length} pages, each with the Google tag`);

// 2. Book a Demo, rendered by the app.
const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("github-pages-export", Date.now().toString());
const { default: worker } = await import(workerUrl.href);
const response = await worker.fetch(
  new Request(`${origin}/book-a-demo`, { headers: { accept: "text/html" } }),
  { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
  { waitUntil() {}, passThroughOnException() {} },
);
if (!response.ok) throw new Error(`Unable to export /book-a-demo: ${response.status} ${response.statusText}`);
// The framework streams the page's title, description, canonical and share tags into a hidden
// block at the end of the body, and moves them into the head only once its script runs. A
// search engine or a link preview reads the file as it is served, so the export moves those
// tags into the head itself. The framework finds them there and adds no second set (checked in
// a browser, 29 Dec 2026: one title, one canonical, no console errors).
const demoHtml = await response.text();
const streamed = demoHtml.match(/(<div hidden=""><!--\$--><div hidden="">)(<title>[\s\S]*?)(<\/div><!--\/\$--><\/div>)/);
if (!streamed || !streamed[2].includes(`<link rel="canonical" href="${origin}/book-a-demo/">`) || demoHtml.split("</head>").length !== 2) {
  throw new Error("Book a Demo's metadata is not where the export expects it");
}
await mkdir(path.join(output, "book-a-demo"), { recursive: true });
await writeFile(
  path.join(output, "book-a-demo/index.html"),
  demoHtml.replace(streamed[0], streamed[1] + streamed[3]).replace("</head>", `${streamed[2]}</head>`),
  "utf8",
);
console.log("Exported /book-a-demo -> book-a-demo/index.html");

// 3. The forwarding pages and the 404 page. They carry no Google tag, so a forwarded visit is
// counted once, on the page it lands on.
const shell = (title, body, head = "") => `<!doctype html>
<html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>${head}
<link rel="icon" href="/assets/badge.png"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#071b35;color:#d4dfed;font:18px/1.5 Arial,Helvetica,sans-serif;text-align:center;padding:24px}h1{color:#fff;font-size:32px;margin:16px 0 8px}a{color:#fff;font-weight:700}a.b{display:inline-block;margin-top:24px;padding:13px 22px;border-radius:7px;background:#f36b21;text-decoration:none}</style></head>
<body><main><img src="/assets/badge.png" alt="" width="118" height="96">${body}</main></body></html>
`;

for (const [from, to] of retired) {
  const target = path.join(output, from.slice(1), "index.html");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(
    target,
    shell(
      "GameDay Huddle",
      `<h1>This page has moved</h1><p><a href="${to}">Continue to GameDay Huddle</a></p>`,
      `<link rel="canonical" href="${to.startsWith("/") ? origin + to : to}"><meta http-equiv="refresh" content="0; url=${to}">`,
    ),
    "utf8",
  );
  console.log(`Forwarded ${from} -> ${to}`);
}
await writeFile(
  path.join(output, "404.html"),
  shell("Page not found | GameDay Huddle", `<h1>We couldn&rsquo;t find that page</h1><p>It may have moved when the site was updated.</p><a class="b" href="/">Go to GameDay Huddle</a>`),
  "utf8",
);

// The design's sitemap lists its own 24 pages; Book a Demo, which search engines already know, joins them.
const lf = (text) => text.replace(/\r\n/g, "\n");
const sitemap = lf(await readFile(path.join(site, "dist/sitemap.xml"), "utf8"));
if (!sitemap.includes("</urlset>")) throw new Error("The design's sitemap.xml has no </urlset>");
await writeFile(path.join(output, "sitemap.xml"), sitemap.replace("</urlset>", `  <url><loc>${origin}/book-a-demo/</loc></url>\n</urlset>`), "utf8");
await writeFile(path.join(output, "robots.txt"), lf(await readFile(path.join(site, "dist/robots.txt"), "utf8")), "utf8");
await writeFile(path.join(output, "CNAME"), "www.gamedayhuddle.com\n", "utf8");
// GitHub Pages must serve the files as they are, without running Jekyll over them.
await writeFile(path.join(output, ".nojekyll"), "", "utf8");

console.log(`GitHub Pages export ready at ${output}`);
