import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { access, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// These tests read pages-out/, the folder GitHub Pages serves, so `npm test` exports it first.
//
// 29 Dec 2026: the site is the approved redesign (Doug's handoff of that day, kept as
// site/CLAUDE_HANDOFF.md). Its words, prices and pictures are the design's and are not judged
// here; an earlier set of tests held the old one-page site to rulings the redesign replaces.
// What is checked is that the design is published exactly as approved, and that the things the
// handoff says must survive it still do: the Google tag, Book a Demo, the links to the platform,
// the old addresses, and what a search engine needs.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "pages-out");
const origin = "https://www.gamedayhuddle.com";
const read = (file) => readFile(path.join(out, file), "utf8");
const exists = (file) => access(path.join(out, file)).then(() => true, () => false);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const count = (text, needle) => text.split(needle).length - 1;

const sports = ["tackle-football", "flag-football", "baseball", "softball", "basketball", "soccer", "hockey", "cheer", "lacrosse", "volleyball", "wrestling", "other"];
const platform = ["registration", "messaging", "scheduling", "fundraising", "management", "tournaments"];
const designPages = [
  "index.html", "platform.html", "sports.html", "features.html", "pricing.html", "resources.html",
  ...platform.map((slug) => `platform/${slug}.html`),
  ...sports.map((slug) => `sports/${slug}.html`),
];
const allPages = [...designPages, "book-a-demo/index.html"];
const publicUrl = (page) => (page === "index.html" ? `${origin}/` : page === "book-a-demo/index.html" ? `${origin}/book-a-demo/` : `${origin}/${page}`);

const approved = new Map(
  (await readFile(path.join(root, "site/SOURCE_SHA256SUMS.txt"), "utf8"))
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split(/\s+/).reverse()),
);
const python = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");

const googleTag = `<script async src="https://www.googletagmanager.com/gtag/js?id=GTM-PPFV9WSC"></script><script>window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'GTM-PPFV9WSC');</script>`;

test("the design's source and assets are the approved files, byte for byte", async () => {
  for (const file of ["build.py", "seo_content.py", "SEO-LAUNCH.md"]) {
    assert.equal(sha256(await readFile(path.join(root, "site", file))), approved.get(file), file);
  }
  const assets = [...approved.keys()].filter((file) => file.startsWith("dist/assets/"));
  assert.equal(assets.length, 14);
  for (const file of assets) {
    assert.equal(sha256(await readFile(path.join(root, "site", file))), approved.get(file), file);
    // The same bytes are what is published.
    assert.equal(sha256(await readFile(path.join(out, file.slice("dist/".length)))), approved.get(file), `published ${file}`);
  }
});

test("build.py still writes the 24 approved pages exactly", async () => {
  // Built the way the approved preview was (no public switch), in a scratch folder.
  const scratch = await mkdtemp(path.join(tmpdir(), "gdh-design-"));
  try {
    execFileSync(python, [path.join(root, "site/build.py")], {
      cwd: scratch,
      env: { ...process.env, GDH_PUBLIC_SITE: "0", GDH_CANONICAL_ORIGIN: origin, PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" },
    });
    for (const page of designPages) {
      assert.equal(sha256(await readFile(path.join(scratch, "dist", page))), approved.get(`dist/${page}`), page);
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});

test("each published page is its approved page, changed only to be indexed and to carry the Google tag", async () => {
  assert.equal(designPages.length, 24);
  const scratch = await mkdtemp(path.join(tmpdir(), "gdh-design-"));
  try {
    execFileSync(python, [path.join(root, "site/build.py")], {
      cwd: scratch,
      env: { ...process.env, GDH_PUBLIC_SITE: "0", GDH_CANONICAL_ORIGIN: origin, PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" },
    });
    for (const page of designPages) {
      const preview = await readFile(path.join(scratch, "dist", page), "utf8");
      const expected = preview
        .replace('<meta name="robots" content="noindex,follow">', '<meta name="robots" content="index,follow,max-image-preview:large">')
        .replace("</head>", `${googleTag}</head>`);
      assert.notEqual(expected, preview, page);
      assert.equal(await read(page), expected, page);
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});

test("every page can be indexed: its own title and description, one H1, its canonical, share tags and structured data", async () => {
  const titles = new Map();
  const descriptions = new Map();
  for (const page of allPages) {
    const html = await read(page);
    const head = html.slice(0, html.indexOf("</head>"));
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title?.endsWith(" | GameDay Huddle"), `${page} title`);
    assert.ok(description && description.length >= 50 && description.length <= 170, `${page} description`);
    assert.ok(!titles.has(title), `${page} shares its title with ${titles.get(title)}`);
    assert.ok(!descriptions.has(description), `${page} shares its description with ${descriptions.get(description)}`);
    titles.set(title, page);
    descriptions.set(description, page);

    assert.equal(count(html, "<h1"), 1, `${page} H1`);
    assert.match(html, /<html lang="en-US">/, page);
    assert.doesNotMatch(html, /noindex/i, page);
    assert.match(head, /<meta name="robots" content="index, ?follow, ?max-image-preview:large">/, page);
    assert.ok(head.includes(`<link rel="canonical" href="${publicUrl(page)}">`), `${page} canonical`);
    assert.equal(count(html, 'rel="canonical"'), 1, `${page} canonical count`);
    assert.equal(count(html, "<title>"), 1, `${page} title count`);
    assert.ok(head.includes(`<meta property="og:url" content="${publicUrl(page)}">`), `${page} og:url`);
    assert.ok(head.includes(`<meta property="og:title" content="${title}">`), `${page} og:title`);
    assert.ok(head.includes(`<meta property="og:image" content="${origin}/assets/social-preview.jpg">`), `${page} og:image`);
    assert.ok(head.includes('<meta name="twitter:card" content="summary_large_image">'), `${page} twitter`);

    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(jsonLd, `${page} structured data`);
    const graph = JSON.parse(jsonLd)["@graph"];
    assert.ok(graph.some((node) => node["@type"] === "Organization" && node.url === `${origin}/`), page);
    assert.ok(graph.some((node) => node.url === publicUrl(page)), `${page} names itself`);
    if (page !== "index.html") assert.ok(graph.some((node) => node["@type"] === "BreadcrumbList"), `${page} breadcrumb`);
  }
});

test("the sitemap lists every page once, robots.txt names it, and the site keeps its domain", async () => {
  const sitemap = await read("sitemap.xml");
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
  assert.deepEqual(listed, allPages.map(publicUrl).sort());
  assert.doesNotMatch(sitemap, /\r/);
  assert.equal(await read("robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  assert.equal(await read("CNAME"), "www.gamedayhuddle.com\n");
  assert.ok(await exists(".nojekyll"));
  assert.ok(await exists("404.html"));
});

test("every link and file a page names is published", async () => {
  const published = async (target) => {
    const clean = decodeURIComponent(target.split(/[?#]/)[0]);
    if (clean === "/") return exists("index.html");
    if (clean.endsWith("/")) return exists(`${clean.slice(1)}index.html`);
    return exists(clean.slice(1));
  };
  for (const page of allPages) {
    const html = await read(page);
    const targets = new Set([...html.matchAll(/\s(?:href|src|data-zoom)="([^"]+)"/g)].map((match) => match[1]));
    for (const target of targets) {
      if (target.startsWith(`${origin}/`)) assert.ok(await published(target.slice(origin.length)), `${page} -> ${target}`);
      else if (target.startsWith("/")) assert.ok(await published(target), `${page} -> ${target}`);
      else if (target.startsWith("#")) assert.ok(html.includes(`id="${target.slice(1)}"`), `${page} -> ${target}`);
      else assert.match(target, /^(?:https:\/\/(?:app\.gamedayhuddle\.com|www\.googletagmanager\.com)\b|mailto:support@gamedayhuddle\.com$)/, `${page} -> ${target}`);
    }
  }
});

test("the main navigation is on every page in full, and Book a Demo wears the same header and footer", async () => {
  const links = (html, tag) => {
    const block = html.match(new RegExp(`<${tag} class="${tag === "header" ? "top" : "footer"}">[\\s\\S]*?</${tag}>`))?.[0];
    assert.ok(block, tag);
    return [...block.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((match) => [match[1], match[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim()]);
  };
  const home = await read("index.html");
  const header = links(home, "header");
  const footer = links(home, "footer");
  for (const [href, label] of [
    ["/", "Home"], ["/platform.html", "Platform"], ["/sports.html", "Sports"], ["/features.html", "Features"],
    ["/pricing.html", "Pricing"], ["/resources.html", "Resources"],
    ["https://app.gamedayhuddle.com/", "Sign In"], [`${origin}/book-a-demo/`, "Book a Demo"],
  ]) assert.ok(header.some((link) => link[0] === href && link[1] === label), label);
  // No page hides its navigation behind a menu button.
  for (const page of allPages) {
    const html = await read(page);
    assert.deepEqual(links(html, "header"), header, `${page} header`);
    assert.deepEqual(links(html, "footer"), footer, `${page} footer`);
    assert.doesNotMatch(html, /class="menu"|menu-button/, page);
  }
  const demo = await read("book-a-demo/index.html");
  assert.ok(demo.slice(0, demo.indexOf("</head>")).includes('<link rel="stylesheet" href="/assets/style.css"/>'));
});

test("every way into the app goes to app.gamedayhuddle.com", async () => {
  for (const page of allPages) {
    const html = await read(page);
    assert.match(html, /<a class="signin" href="https:\/\/app\.gamedayhuddle\.com\/">Sign In<\/a>/, page);
    for (const where of ["support", "privacy", "terms", "delete-account"]) {
      assert.ok(html.includes(`href="https://app.gamedayhuddle.com/${where}"`), `${page} ${where}`);
    }
    const outside = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
    for (const link of outside) assert.match(link, /^https:\/\/(?:app|www)\.gamedayhuddle\.com\//, `${page} -> ${link}`);
  }
});

// Doug, 14 Nov 2026: Book a Demo is a form (name, email, organization name, sports to pick from,
// state, best contact number, a message, Submit) that reaches his email through the platform's
// server. The redesign's Book a Demo buttons all lead to it.
test("Book a Demo is still the working form, and every demo button leads to it", async () => {
  for (const page of designPages) {
    assert.ok(count(await read(page), `href="${origin}/book-a-demo/"`) >= 3, page);
  }
  const html = await read("book-a-demo/index.html");
  for (const label of ["Name", "Email", "Organization name", "Sports", "State", "Best contact number", "Message", "Submit"]) {
    assert.ok(html.includes(`>${label}<`), label);
  }
  for (const sport of ["Baseball", "Basketball", "Cheer", "Flag football", "Hockey", "Lacrosse", "Soccer", "Softball", "Tackle football", "Volleyball", "Wrestling", "Other"]) {
    assert.match(html, new RegExp(`type="checkbox"[^>]*value="${sport}"|value="${sport}"[^>]*type="checkbox"`), sport);
  }
  assert.match(html, /<form[^>]*aria-label="Book a demo"/);
  assert.match(html, /<select[^>]*name="state"/);
  assert.match(html, /<option value="Texas">Texas<\/option>/);
  assert.match(html, /name="phone"[^>]*type="tel"|type="tel"[^>]*name="phone"/);
  assert.match(html, /name="email"[^>]*type="email"[^>]*required|type="email"[^>]*name="email"/);
  assert.match(html, /<textarea[^>]*name="message"/);
  assert.match(html, /<button[^>]*type="submit"/);
  // The form's script is published with the page.
  const scripts = [...html.matchAll(/(?:src|href)="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map((match) => match[1]);
  assert.ok(scripts.some((file) => file.includes("DemoForm")));
  for (const file of scripts) assert.ok(await exists(file.slice(1)), file);

  const links = await readFile(path.join(root, "app/components/links.ts"), "utf8");
  // Production since the platform's release of 15 Nov 2026 (docs/demo-request.md DR-12); never dev.
  assert.match(links, /DEMO_REQUEST_URL = "https:\/\/api\.gamedayhuddle\.com\/public\/demo-requests"/);
  assert.doesNotMatch(links, /azurecontainerapps/);
  const form = await readFile(path.join(root, "app/components/DemoForm.tsx"), "utf8");
  assert.match(form, /fetch\(DEMO_REQUEST_URL, \{\s*method: "POST",\s*headers: \{ "content-type": "application\/json" \},\s*body: JSON\.stringify\(request\),/);
});

// Doug, 30 Dec 2026: an accepted demo request is one GA4 `generate_lead` event with
// `lead_type: "book_demo"` and nothing the visitor typed. It is sent from one place, after the
// thanks message is shown, and never on load, on click, on a validation stop or on a failed send.
test("an accepted demo request sends one generate_lead event, with nothing the visitor typed", async () => {
  const form = await readFile(path.join(root, "app/components/DemoForm.tsx"), "utf8");
  assert.match(form, /LEAD_EVENT = "generate_lead"/);
  assert.match(form, /LEAD_TYPE = "book_demo"/);
  // One call to the tag in the whole component, and its parameters are fixed words.
  assert.equal(count(form, "gtag("), 1);
  assert.match(form, /gtag\("event", LEAD_EVENT, \{ lead_type: LEAD_TYPE \}\);/);
  assert.equal(count(form, "sendLeadEvent()"), 2); // its definition and its one use
  assert.doesNotMatch(form, /dataLayer/);
  // Its one use is the effect that follows an accepted request, guarded so it runs once.
  assert.match(form, /const accepted = status\.kind === "sent" && status\.lead;\s*useEffect\(\(\) => \{\s*if \(!accepted \|\| leadSent\.current\) return;\s*leadSent\.current = true;\s*sendLeadEvent\(\);\s*\}, \[accepted\]\);/);
  // "sent" is set in one place: after the server's answer was checked, and never for the trap field.
  assert.equal(count(form, 'kind: "sent", lead:'), 1);
  assert.match(form, /if \(!response\.ok\) throw new Error\(`HTTP \$\{response\.status\}`\);[\s\S]{0,300}setStatus\(\{ kind: "sent", lead: request\.website === "" \}\);\s*\} catch \{\s*setStatus\(\{ kind: "failed"/);

  // The published page says nothing of the event until the form's script runs, and the script
  // that is published carries it once.
  const html = await read("book-a-demo/index.html");
  assert.doesNotMatch(html, /generate_lead/);
  const chunks = [...html.matchAll(/(?:src|href)="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map((match) => match[1]);
  let sends = 0;
  for (const file of chunks) sends += count(await read(file.slice(1)), "generate_lead");
  assert.equal(sends, 1);
  // No other page carries it.
  for (const page of designPages) assert.doesNotMatch(await read(page), /generate_lead/, page);
});

// Doug, 29 Dec 2026: the Google tag on every public marketing page, once. The container carries
// the GA4 destination, and naming the measurement ID here as well would count every page view twice.
test("the Google tag is on every page once, and the GA4 ID is never configured here", async () => {
  const loader = "https://www.googletagmanager.com/gtag/js?id=GTM-PPFV9WSC";
  for (const page of designPages) {
    const html = await read(page);
    assert.equal(count(html, googleTag), 1, page);
    assert.equal(count(html, "googletagmanager.com"), 1, page);
    assert.equal(count(html, "gtag('config'"), 1, page);
    assert.ok(html.indexOf(googleTag) < html.indexOf("</head>"), page);
  }
  // Book a Demo gets it from the app's root layout, as it has since the tag went live.
  const demo = await read("book-a-demo/index.html");
  const preloads = demo.match(/<link[^>]*rel="preload"[^>]*>/g)?.filter((link) => link.includes(loader)) ?? [];
  assert.equal(preloads.length, 1);
  const layout = await readFile(path.join(root, "app/layout.tsx"), "utf8");
  assert.equal(count(layout, "<GoogleTag />"), 1);
  const tag = await readFile(path.join(root, "app/components/GoogleTag.tsx"), "utf8");
  assert.match(tag, /GOOGLE_TAG_ID = "GTM-PPFV9WSC"/);
  assert.equal(count(tag, "<Script "), 2);
  assert.equal(count(tag, "googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}"), 1);
  assert.match(tag, /window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)\{dataLayer\.push\(arguments\);\}\s*gtag\('js', new Date\(\)\);\s*gtag\('config', '\$\{GOOGLE_TAG_ID\}'\);/);
  assert.equal(count(tag, "gtag('config'"), 1);

  // No page, and no file of this repository, names a GA4 measurement ID or the other tag loader.
  for (const page of [...allPages, "404.html", "about/index.html"]) {
    const html = await read(page);
    assert.doesNotMatch(html, /gtm\.js\?id=/, page);
    assert.doesNotMatch(html, /\bG-[A-Z0-9]{8,}\b/, page);
  }
  for (const dir of ["app", "scripts", "site"]) {
    for (const entry of await readdir(path.join(root, dir), { recursive: true })) {
      if (!/\.(?:ts|tsx|mjs|py|js)$/.test(entry)) continue;
      const source = await readFile(path.join(root, dir, entry), "utf8");
      assert.doesNotMatch(source, /gtag\('config', 'G-|["'`]G-[A-Z0-9]{6,}["'`]/, entry);
    }
  }
  // The forwarding pages and the 404 page carry no tag: a forwarded visit is counted where it lands.
  for (const page of ["404.html", "about/index.html", "sports/index.html"]) {
    assert.doesNotMatch(await read(page), /googletagmanager/, page);
  }
});

test("every address the site used to have still leads somewhere true", async () => {
  const forwards = {
    about: "/", demo: "/book-a-demo/", download: "/", signup: "/", contact: "/book-a-demo/", admin: "/",
    login: "https://app.gamedayhuddle.com", account: "https://app.gamedayhuddle.com",
    privacy: "https://app.gamedayhuddle.com/privacy", terms: "https://app.gamedayhuddle.com/terms",
    sports: "/sports.html", platform: "/platform.html", pricing: "/pricing.html",
  };
  for (const [from, to] of Object.entries(forwards)) {
    const html = await read(`${from}/index.html`);
    assert.ok(html.includes(`<meta http-equiv="refresh" content="0; url=${to}">`), from);
    assert.ok(html.includes(`<link rel="canonical" href="${to.startsWith("/") ? origin + to : to}">`), from);
    assert.match(html, /<meta name="robots" content="noindex">/, from);
  }
  // The two addresses search engines hold for the old site are still pages: / and /book-a-demo.
  assert.ok(await exists("index.html"));
  assert.ok(await exists("book-a-demo/index.html"));
});

test("the pricing is the approved pricing, and the calculator uses it", async () => {
  const pricing = await read("pricing.html");
  assert.match(pricing, /<span class="price">\$10 <small>per paid athlete registration<\/small><\/span>/);
  assert.equal(count(pricing, "<strong>$10 / team</strong>"), 2);
  assert.match(pricing, /id="fee" aria-live="polite">\$1,200</);
  const script = await read("assets/main.js");
  assert.match(script, /\(n\*10\)\.toLocaleString/);
  assert.match(await read("features.html"), /Additional cost · \$5\/report/);
});
