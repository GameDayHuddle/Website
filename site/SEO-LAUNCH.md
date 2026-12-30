# GameDay Huddle SEO launch checklist

The preview is owner-private. The generated HTML contains noindex,follow by default to avoid indexing the unpublished preview. Each page has unique metadata, canonical production URLs, Open Graph and Twitter metadata, crawlable links and structured data. The generated sitemap lists the intended public URLs.

## When moving this design to www.gamedayhuddle.com

1. Keep the existing booking form at /book-a-demo/ and application links on app.gamedayhuddle.com. Ensure old marketing links redirect to their corresponding new URLs where needed; preserve traffic, backlinks and functionality.
2. Run `GDH_PUBLIC_SITE=1 GDH_CANONICAL_ORIGIN=https://www.gamedayhuddle.com python build.py` for the public deployment **only after** the intended domain is ready. This changes noindex to index,follow and advertises the XML sitemap from robots.txt. Do not publish the private hostname for search.
3. Confirm HTTPS and domain ownership, and ensure all sitemap URLs serve 200 and match canonical tags. Keep a single canonical domain; redirect HTTP and noncanonical hostnames.
4. Verify the production domain in Google Search Console and Bing Webmaster Tools, submit https://www.gamedayhuddle.com/sitemap.xml, and use URL Inspection on the homepage and representative sport pages. Verify structured data with Google's Rich Results Test, inspect mobile usability and run PageSpeed Insights on the live domain.
5. Track query impressions, click-through, indexed URLs and demo conversions. Add analytics tags only with the user's approved tracking setup. Use the data to refine content. SEO results and rich results are not guaranteed.

Do not add fake ratings, keyword stuffing, unverifiable claims or thin location doorway pages. Planned features are labeled. If launch requirements change, update page content before indexing.
