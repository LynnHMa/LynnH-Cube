import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const indexHtml = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtml)) {
  throw new Error('dist/index.html not found — run `vite build` first.');
}

// 1. Disable Jekyll processing on GitHub Pages
fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

// 2. SPA fallback for unknown aliases
fs.copyFileSync(indexHtml, path.join(distDir, '404.html'));

// 3. Pre-generate static entry points so direct URL hits return HTTP 200 on GitHub Pages
const staticRoutes = [
  'me',
  'me/blog',
  'me/experiments',
  'nurlme',
  'cunmin18',
  'blog',
  'experiments',
];

const postsDir = path.resolve('src/content/posts');
if (fs.existsSync(postsDir)) {
  for (const file of fs.readdirSync(postsDir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    if (slug) {
      staticRoutes.push(`me/blog/${slug}`);
    }
  }
}

for (const route of staticRoutes) {
  const targetDir = path.join(distDir, route);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.copyFileSync(indexHtml, path.join(targetDir, 'index.html'));
}

console.log(`[postbuild] Generated .nojekyll, 404.html, and ${staticRoutes.length} static route entries.`);
