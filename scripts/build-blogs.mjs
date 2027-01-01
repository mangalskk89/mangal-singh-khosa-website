import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, "content/posts");
const BLOG_DIR = path.join(ROOT, "blogs");
const BASE_URL = "https://mangalsinghkhosa.com";
const AUTHOR = "Mangal Singh Khosa";
const PERSON_ID = BASE_URL + "/#person";
const WEBSITE_ID = BASE_URL + "/#website";

function esc(value = "") {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function yamlScalar(value) {
  if (value == null) return "";
  const s = String(value).trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replaceAll('""', '"').replaceAll("\\'", "'");
  }
  return s;
}
function parseFrontMatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error("Post is missing YAML front matter.");
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) data[m[1]] = yamlScalar(m[2]);
  }
  return { data, body: match[2].trim() };
}
function inline(text) {
  return esc(text)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}
function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const out = [];
  let paragraph = [], list = null;
  const closeList = () => { if (list) { out.push(list === "ul" ? "</ul>" : "</ol>"); list = null; } };
  const flush = () => { if (paragraph.length) { out.push("<p>" + inline(paragraph.join(" ")) + "</p>"); paragraph = []; } };
  for (const line of lines) {
    const t = line.trim();
    if (!t) { flush(); closeList(); continue; }
    if (/^#{1,3}\s/.test(t)) {
      flush(); closeList();
      const level = t.match(/^#+/)[0].length;
      out.push(`<h${level + 1}>${inline(t.replace(/^#{1,3}\s+/, ""))}</h${level + 1}>`);
    } else if (/^[-*]\s+/.test(t) || /^\d+\.\s+/.test(t)) {
      flush();
      const kind = /^\d+\./.test(t) ? "ol" : "ul";
      if (list !== kind) { closeList(); out.push(kind === "ul" ? "<ul>" : "<ol>"); list = kind; }
      out.push("<li>" + inline(t.replace(/^(?:[-*]|\d+\.)\s+/, "")) + "</li>");
    } else {
      closeList(); paragraph.push(t);
    }
  }
  flush(); closeList();
  return out.join("\n");
}
function readPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs.readdirSync(POSTS_DIR).filter(f => f.endsWith(".md")).map(file => {
    const parsed = parseFrontMatter(fs.readFileSync(path.join(POSTS_DIR, file), "utf8"));
    const p = parsed.data;
    if (p.draft === "true") return null;
    for (const key of ["title", "slug", "date", "category", "description"]) {
      if (!p[key]) throw new Error(`${file}: required field '${key}' is missing.`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) throw new Error(`${file}: invalid slug.`);
    return { ...p, body: parsed.body, file };
  }).filter(Boolean);
}
function makeArticle(post) {
  const url = `${BASE_URL}/blogs/${post.slug}.html`;
  const title = esc(post.title), description = esc(post.seo_description || post.description);
  const image = post.cover_image ? (post.cover_image.startsWith("/") ? BASE_URL + post.cover_image : BASE_URL + "/" + post.cover_image) : BASE_URL + "/assets/mangal-singh-khosa-home.webp";
  const category = esc(post.category.toUpperCase());
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Person", "@id": PERSON_ID, name: AUTHOR, url: BASE_URL + "/", jobTitle: "Sales & Marketing Expert for Business Growth" },
      { "@type": "WebSite", "@id": WEBSITE_ID, url: BASE_URL + "/", name: AUTHOR, publisher: { "@id": PERSON_ID }, inLanguage: "en-IN" },
      { "@type": "Article", "@id": url + "#article", headline: post.title, description: post.seo_description || post.description, datePublished: post.date, url, image, mainEntityOfPage: { "@type": "WebPage", "@id": url }, author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID }, inLanguage: "en-IN", isPartOf: { "@id": WEBSITE_ID } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL + "/" },
        { "@type": "ListItem", position: 2, name: "Insights", item: BASE_URL + "/blogs.html" },
        { "@type": "ListItem", position: 3, name: post.title, item: url }
      ]}
    ]
  };
  const nav = `<header class="site-header"><a class="brand" href="../index.html"><span class="brand-mark">MK</span><span>Mangal Singh Khosa<small>Sales • Marketing • Growth</small></span></a><button aria-expanded="false" aria-label="Open navigation" class="menu-toggle">☰</button><nav class="nav"><a href="../index.html">Home</a><a href="../about.html">About</a><a href="../expertise.html">Expertise</a><a href="../growth-360.html">Growth 360</a><a class="active" href="../blogs.html">Insights</a><a href="../books.html">Books</a><a class="nav-cta" href="../contact.html">Start a conversation ↗</a></nav></header>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow"><title>${esc(post.seo_title || post.title + " | " + AUTHOR)}</title><meta name="description" content="${description}"><link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:site_name" content="${AUTHOR}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(image)}"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${esc(image)}"><meta name="author" content="${AUTHOR}"><meta name="theme-color" content="#102B4E"><link rel="stylesheet" href="../assets/styles.css"><script type="application/ld+json">${JSON.stringify(schema)}</script></head><body><a class="skip-link" href="#main-content">Skip to main content</a>${nav}<main id="main-content"><section class="wrap article-wrap"><article class="article"><p class="eyebrow">${category}</p><h1>${title}</h1><p class="article-meta">${AUTHOR.toUpperCase()} · IDEAS &amp; INSIGHTS · ${esc(post.date)}</p>${post.lead ? '<p class="lead">' + esc(post.lead) + '</p>' : ""}${markdownToHtml(post.body)}<p class="notice">These are general professional perspectives, not a substitute for a business-specific assessment. Recommendations should be adapted to the facts and context of each organization.</p><p><a class="text-link" href="../blogs.html">← BACK TO IDEAS &amp; INSIGHTS</a></p></article></section></main><footer class="footer"><span>© <span data-year=""></span> Mangal Singh Khosa. All rights reserved.</span><div class="footer-links"><a href="https://www.linkedin.com/in/khosa-mangal-singh/" rel="noopener" target="_blank">LinkedIn ↗</a><a href="../contact.html">Contact</a></div></footer><script src="../assets/site.js"></script></body></html>`;
}
function makeListing(posts) {
  const current = fs.readFileSync(path.join(ROOT, "blogs.html"), "utf8");
  const list = posts.sort((a,b) => (b.date || "").localeCompare(a.date || "")).map((p,i) =>
    `<article class="blog-card"><span class="meta">${String(i+1).padStart(2,"0")} / ${esc(p.category.toUpperCase())}</span><div><h2><a href="blogs/${esc(p.slug)}.html">${esc(p.title)}</a></h2><p>${esc(p.description)}</p></div><a href="blogs/${esc(p.slug)}.html">READ ↗</a></article>`
  ).join("");
  const replacement = '<section class="wrap blog-list">' + list + '</section>';
  if (!current.includes('<section class="wrap blog-list">') || !current.includes("</section><section class="cta">")) {
    throw new Error("Could not safely locate the existing blog-list section; no listing output written.");
  }
  fs.writeFileSync(path.join(ROOT, "blogs.html"), current.replace(/<section class="wrap blog-list">[\s\S]*?<\/section>(?=<section class="cta">)/, replacement));
}
function updateSitemap(posts) {
  const file = path.join(ROOT, "sitemap.xml");
  let xml = fs.readFileSync(file, "utf8");
  const today = new Date().toISOString().slice(0,10);
  for (const p of posts) {
    const loc = `${BASE_URL}/blogs/${p.slug}.html`;
    if (!xml.includes("<loc>" + loc + "</loc>")) {
      xml = xml.replace("</urlset>", `  <url><loc>${loc}</loc><lastmod>${today}</lastmod></url>\n</urlset>`);
    }
  }
  fs.writeFileSync(file, xml);
}
const posts = readPosts();
for (const post of posts) {
  const output = path.join(BLOG_DIR, post.slug + ".html");
  if (fs.existsSync(output)) {
    console.warn(`Skipping ${post.slug}: HTML page already exists. Remove/migrate its source deliberately before replacing it.`);
    continue;
  }
  fs.writeFileSync(output, makeArticle(post));
}
if (posts.length) {
  makeListing(posts);
  updateSitemap(posts);
}
console.log(`Blog build complete. Published Markdown posts: ${posts.length}.`);
