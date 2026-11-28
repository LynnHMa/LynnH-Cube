import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const indexHtml = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtml)) {
  throw new Error('dist/index.html not found — run `vite build` first.');
}

function resolveSiteUrl() {
  const explicit = (process.env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;

  const baseRaw = (process.env.VITE_BASE_PATH ?? '/').trim().replace(/^\/+|\/+$/g, '');
  if (baseRaw) {
    return `https://lynnhma.github.io/${baseRaw}`;
  }
  return 'https://lynnhma.xyz';
}

function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeXml(value) {
  return escapeAttr(value).replaceAll("'", '&apos;');
}

function replaceMeta(html, keyAttr, value) {
  const safe = escapeAttr(value);
  const pattern = new RegExp(`(<meta\\s+[^>]*${keyAttr}[^>]*?\\bcontent=")[^"]*("[^>]*>)`, 'i');
  return html.replace(pattern, `$1${safe}$2`);
}

function applyMeta(html, meta, rssHref) {
  const type = meta.type ?? 'website';
  let out = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  out = replaceMeta(out, 'name="description"', meta.description);
  out = replaceMeta(out, 'itemprop="name"', meta.title);
  out = replaceMeta(out, 'itemprop="description"', meta.description);
  out = replaceMeta(out, 'itemprop="image"', meta.image);
  out = replaceMeta(out, 'property="og:type"', type);
  out = replaceMeta(out, 'property="og:title"', meta.title);
  out = replaceMeta(out, 'property="og:description"', meta.description);
  out = replaceMeta(out, 'property="og:url"', meta.url);
  out = replaceMeta(out, 'property="og:image"', meta.image);
  out = replaceMeta(out, 'name="twitter:title"', meta.title);
  out = replaceMeta(out, 'name="twitter:description"', meta.description);
  out = replaceMeta(out, 'name="twitter:image"', meta.image);
  out = out.replace(
    /(<link\s+[^>]*type="application\/rss\+xml"[^>]*?\bhref=")[^"]*("[^>]*>)/i,
    `$1${escapeAttr(rssHref)}$2`
  );
  return out;
}

function parsePostMeta(raw, fallbackSlug, fileName) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?/);
  const fileDateMatch = fileName.match(/^(\d{4}-\d{2}-\d{2})-/);

  let rawTitle = fallbackSlug;
  let summary = '';
  let date = fileDateMatch ? fileDateMatch[1] : '1970-01-01';
  let category = '随笔';

  if (match) {
    for (const line of match[1].split('\n')) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key === 'title' && val) rawTitle = val;
      if (key === 'summary' && val) summary = val;
      if (key === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(val)) date = val;
      if (key === 'category' && val) category = val;
    }
  }

  return {
    rawTitle,
    title: `${rawTitle} | LynnH_Ma`,
    description: summary || `${rawTitle} — LynnHMa 博客。`,
    date,
    category,
  };
}

function toRfc822(dateStr) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T00:00:00Z`)
    : new Date(dateStr);
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

const siteUrl = resolveSiteUrl();
const rssUrl = `${siteUrl}/rss.xml`;
const sitemapUrl = `${siteUrl}/sitemap.xml`;
const mainCover = `${siteUrl}/og-cover.png`;
const corenyanCover = `${siteUrl}/corenyan/og-cover.png`;
const templateHtml = fs.readFileSync(indexHtml, 'utf8');

const defaultMeta = {
  title: 'LynnH_Ma',
  description: 'LynnHMa 的个人主页、实验归档与博客笔记。',
  url: `${siteUrl}/`,
  image: mainCover,
  type: 'website',
};

// Rewrite root dist/index.html + 404.html with resolved siteUrl
const rootHtml = applyMeta(templateHtml, defaultMeta, rssUrl);
fs.writeFileSync(indexHtml, rootHtml);
fs.writeFileSync(path.join(distDir, '404.html'), rootHtml);

// 1. Disable Jekyll processing on GitHub Pages
fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

// 2. Per-route share metadata (titles match src/main.ts runtime document.title)
const routeEntries = [
  {
    route: 'me',
    title: defaultMeta.title,
    description: defaultMeta.description,
  },
  {
    route: 'me/blog',
    title: 'BLOG | LynnH_Ma',
    description: 'LynnHMa 的博客。',
  },
  {
    route: 'blog',
    title: 'BLOG | LynnH_Ma',
    description: 'LynnHMa 的博客。',
  },
  {
    route: 'me/experiments',
    title: 'EXPERIMENTS | LynnH_Ma',
    description: '实验档案室',
  },
  {
    route: 'experiments',
    title: 'EXPERIMENTS | LynnH_Ma',
    description: '实验档案室',
  },
  {
    route: 'corenyan',
    title: 'CoreNyan | 小可',
    description: '小可',
    image: corenyanCover,
  },
  {
    route: 'nurlme',
    title: 'NurlMe | 归档',
    description: '糯米-NurlMe 历史档案室（2021–2025）。',
  },
  {
    route: 'cunmin18',
    title: 'CunMin18 | 村民拾八',
    description: '你好！我叫村民拾八！',
  },
  {
    route: 'arch',
    title: 'Arch | 赛博副驾 // FLIPSIDE',
    description: 'LynnH的赛博副驾',
  },
];

const posts = [];
const postsDir = path.resolve('src/content/posts');
if (fs.existsSync(postsDir)) {
  for (const file of fs.readdirSync(postsDir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    if (!slug) continue;

    const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
    const parsed = parsePostMeta(raw, slug, file);
    posts.push({
      slug,
      rawTitle: parsed.rawTitle,
      title: parsed.title,
      description: parsed.description,
      date: parsed.date,
      category: parsed.category,
    });
    routeEntries.push({
      route: `me/blog/${slug}`,
      title: parsed.title,
      description: parsed.description,
      type: 'article',
    });
  }
}

posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

for (const entry of routeEntries) {
  const targetDir = path.join(distDir, entry.route);
  fs.mkdirSync(targetDir, { recursive: true });
  const html = applyMeta(
    templateHtml,
    {
      title: entry.title,
      description: entry.description,
      url: `${siteUrl}/${entry.route}`,
      image: entry.image ?? mainCover,
      type: entry.type ?? 'website',
    },
    rssUrl
  );
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
}

// 3. robots.txt — keep hidden / easter-egg realms out of crawlers
const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  'Disallow: /nurlme',
  'Disallow: /nurlme/',
  'Disallow: /cunmin18',
  'Disallow: /cunmin18/',
  'Disallow: /arch',
  'Disallow: /arch/',
  '',
  `Sitemap: ${sitemapUrl}`,
  '',
].join('\n');
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt);

// 4. sitemap.xml — public canonical routes + blog posts only (no secret realms)
const publicPages = [
  { loc: `${siteUrl}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${siteUrl}/me`, changefreq: 'weekly', priority: '0.9' },
  { loc: `${siteUrl}/me/blog/`, changefreq: 'weekly', priority: '0.9' },
  { loc: `${siteUrl}/me/experiments`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${siteUrl}/corenyan`, changefreq: 'monthly', priority: '0.8' },
  ...posts.map((post) => ({
    loc: `${siteUrl}/me/blog/${encodeURIComponent(post.slug)}`,
    lastmod: post.date,
    changefreq: 'monthly',
    priority: '0.7',
  })),
];

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...publicPages.map((page) => {
    const lines = [
      '  <url>',
      `    <loc>${escapeXml(page.loc)}</loc>`,
      ...(page.lastmod ? [`    <lastmod>${escapeXml(page.lastmod)}</lastmod>`] : []),
      `    <changefreq>${page.changefreq}</changefreq>`,
      `    <priority>${page.priority}</priority>`,
      '  </url>',
    ];
    return lines.join('\n');
  }),
  '</urlset>',
  '',
].join('\n');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);

// 5. rss.xml — RSS 2.0 feed auto-generated from src/content/posts/*.md
const latestDate = posts[0]?.date ? toRfc822(posts[0].date) : new Date().toUTCString();
const rssItems = posts.map((post) => {
  const link = `${siteUrl}/me/blog/${encodeURIComponent(post.slug)}`;
  return [
    '    <item>',
    `      <title>${escapeXml(post.rawTitle)}</title>`,
    `      <link>${escapeXml(link)}</link>`,
    `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
    `      <pubDate>${escapeXml(toRfc822(post.date))}</pubDate>`,
    `      <category>${escapeXml(post.category)}</category>`,
    `      <description>${escapeXml(post.description)}</description>`,
    '    </item>',
  ].join('\n');
});

const rssXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  '  <channel>',
  '    <title>LynnH_Ma | 博客笔记</title>',
  `    <link>${escapeXml(`${siteUrl}/me/blog/`)}</link>`,
  `    <atom:link href="${escapeXml(rssUrl)}" rel="self" type="application/rss+xml" />`,
  '    <description>LynnHMa 的个人主页、实验归档与博客笔记。</description>',
  '    <language>zh-CN</language>',
  `    <lastBuildDate>${escapeXml(latestDate)}</lastBuildDate>`,
  ...rssItems,
  '  </channel>',
  '</rss>',
  '',
].join('\n');
fs.writeFileSync(path.join(distDir, 'rss.xml'), rssXml);

console.log(
  `[postbuild] Generated .nojekyll, 404.html, robots.txt, sitemap.xml (${publicPages.length} urls), rss.xml (${posts.length} posts), and ${routeEntries.length} route entries (${siteUrl}).`
);
