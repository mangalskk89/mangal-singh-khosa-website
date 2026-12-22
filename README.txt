VERSION 9 — SEO & AI SEARCH FOUNDATION

This is a corrected deployment package for https://mangalsinghkhosa.com/ .

IMPORTANT: Upload the CONTENTS of this folder to the root of the existing GitHub repository. Do not upload the outer ZIP folder as a nested directory. Preserve the assets/ and blogs/ folders.

What changed:
- Restored the intended /assets/ directory for CSS, JavaScript, images and PDFs.
- Moved all ten article pages into /blogs/ to match their canonical URLs, sitemap entries and internal links.
- Replaced the placeholder sitemap domain in robots.txt.
- Rebuilt sitemap.xml with the correct canonical URLs.
- Added consistent author, Open Graph and Twitter metadata.
- Added structured data for the personal profile, website, pages, articles and Pitamaas Growth 360 service.
- Expanded all ten articles with practical, original sections while retaining their existing content and visual design.
- Added llms.txt as an optional plain-language discovery file. It is not an official Google ranking factor.
- Added accessible skip navigation and lazy loading for supporting images.

DEPLOYMENT
1. Download and extract this ZIP.
2. Open the extracted folder.
3. Upload its contents (index.html, other root HTML pages, robots.txt, sitemap.xml, llms.txt, assets/ and blogs/) to the root of the existing GitHub repository, replacing the previous files.
4. Before the final commit, delete these obsolete root-level article files if they still exist in the repository (the new versions are inside blogs/): b2b-lead-generation-system.html, b2b-positioning.html, brand-positioning-customers-choose.html, business-growth-audit.html, business-scaling-without-sales-chaos.html, hidden-cost-poor-sales-followup.html, marketing-sales-alignment.html, marketing-without-strategy-wastes-money.html, practical-business-growth-roadmap.html and sme-international-market-entry.html.
5. Old root-level styles.css, site.js, image and PDF copies are no longer used; they may also be deleted after confirming the matching files exist in assets/.
6. Commit the changes and wait for Cloudflare Pages to deploy.
7. Check https://mangalsinghkhosa.com/robots.txt and https://mangalsinghkhosa.com/sitemap.xml .
8. In Google Search Console, open Sitemaps and submit sitemap.xml. Then inspect the homepage and key article URLs and request indexing where appropriate.

No ranking or indexing outcome is guaranteed. Search engines decide when and whether to crawl, index and rank pages.
