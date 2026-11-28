import { Marked, type Tokens } from 'marked';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import csharp from 'highlight.js/lib/languages/csharp';
import java from 'highlight.js/lib/languages/java';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import cpp from 'highlight.js/lib/languages/cpp';
import plaintext from 'highlight.js/lib/languages/plaintext';
import type { IdentityFolderId } from '../data/site';
import { withBase } from '../utils/paths';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('cs', csharp);
hljs.registerLanguage('java', java);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('plaintext', plaintext);

export interface TocHeading {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  summary: string;
  readingMinutes: number;
  html: string;
  headings: TocHeading[];
}

interface FrontmatterData {
  title: string;
  date: string;
  category: string;
  tags: string[];
  summary: string;
  body: string;
}

interface RawFrontmatter {
  meta: Record<string, string | string[]>;
  body: string;
}

function parseRawFrontmatter(raw: string): RawFrontmatter {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: normalized.trim() };
  }

  const [, metaBlock, body] = match;
  const meta: Record<string, string | string[]> = {};
  let currentListKey: string | null = null;

  for (const line of metaBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('- ') && currentListKey) {
      const val = trimmed.slice(2).trim().replace(/^['"]|['"]$/g, '');
      const prev = meta[currentListKey];
      if (Array.isArray(prev)) prev.push(val);
      continue;
    }

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawVal = trimmed.slice(colonIdx + 1).trim();
    currentListKey = null;

    if (!rawVal) {
      meta[key] = [];
      currentListKey = key;
      continue;
    }

    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      meta[key] = rawVal
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      meta[key] = rawVal.replace(/^['"]|['"]$/g, '');
    }
  }

  return { meta, body: body.trim() };
}

function strMeta(meta: Record<string, string | string[]>, key: string, fallback = ''): string {
  const v = meta[key];
  return typeof v === 'string' ? v : fallback;
}

function listMeta(meta: Record<string, string | string[]>, key: string): string[] {
  const v = meta[key];
  return Array.isArray(v) ? v : [];
}

function parseFrontmatter(raw: string): FrontmatterData {
  const { meta, body } = parseRawFrontmatter(raw);
  return {
    title: strMeta(meta, 'title', '未命名随笔'),
    date: strMeta(meta, 'date', '1970-01-01'),
    category: strMeta(meta, 'category', '随笔'),
    tags: listMeta(meta, 'tags'),
    summary: strMeta(meta, 'summary', ''),
    body,
  };
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function slugifyHeading(text: string, used: Map<string, number>): string {
  const base = text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .trim()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
    .replace(/\s+/g, '-') || 'section';

  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

const LOCAL_CONTENT_IMAGES = import.meta.glob(
  './**/*.{png,jpg,jpeg,webp,gif,svg,avif,PNG,JPG,JPEG,WEBP,GIF,SVG,AVIF}',
  {
    query: '?url',
    import: 'default',
    eager: true,
  }
) as Record<string, string>;

function resolveMarkdownImageSrc(rawHref: string, mdFilePath: string): string {
  const trimmed = rawHref.trim();
  if (!trimmed) return '';
  if (/^(?:https?:)?\/\//i.test(trimmed) || /^data:image\//i.test(trimmed)) {
    return trimmed;
  }

  const [pathOnly, suffix = ''] = trimmed.split(/(?=[?#])/);
  let decodedPath = pathOnly;
  try {
    decodedPath = decodeURIComponent(pathOnly);
  } catch {
    decodedPath = pathOnly;
  }

  if (decodedPath.startsWith('/')) {
    return withBase(decodedPath) + suffix;
  }

  const baseSegments = mdFilePath.replaceAll('\\', '/').replace(/^\.\//, '').split('/');
  baseSegments.pop();

  for (const part of decodedPath.replaceAll('\\', '/').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') {
      baseSegments.pop();
    } else {
      baseSegments.push(part);
    }
  }

  const normalizedRel = `./${baseSegments.join('/')}`;
  const bundledUrl = LOCAL_CONTENT_IMAGES[normalizedRel];
  if (bundledUrl) {
    return bundledUrl + suffix;
  }

  const joined = baseSegments.join('/');
  const publicIdx = joined.lastIndexOf('public/');
  if (publicIdx !== -1) {
    return withBase(`/${joined.slice(publicIdx + 'public/'.length)}`) + suffix;
  }

  return trimmed;
}

function renderMarkdown(md: string, mdFilePath = ''): { html: string; headings: TocHeading[] } {
  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const instance = new Marked({
    gfm: true,
    breaks: false,
  });

  instance.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading): string {
        const inlineHtml = this.parser.parseInline(tokens);
        const plainText = inlineHtml.replace(/<[^>]+>/g, '').trim();
        const id = slugifyHeading(plainText, usedIds);
        if (depth === 2 || depth === 3) {
          headings.push({ id, text: plainText, depth });
        }
        return `<h${depth} id="${escapeHtml(id)}">${inlineHtml}</h${depth}>\n`;
      },
      code({ text, lang }: Tokens.Code): string {
        const language = (lang || 'plaintext').trim().toLowerCase();
        const validLang = hljs.getLanguage(language) ? language : 'plaintext';
        const highlighted = hljs.highlight(text, { language: validLang }).value;
        const encoded = encodeURIComponent(text);
        return (
          `<div class="code-block">` +
          `<div class="code-bar"><span>${escapeHtml(language)}</span>` +
          `<button class="code-copy-btn" type="button" data-code="${escapeHtml(encoded)}">复制</button></div>` +
          `<pre><code class="hljs language-${escapeHtml(validLang)}">${highlighted}</code></pre>` +
          `</div>\n`
        );
      },
      image({ href, title, text }: Tokens.Image): string {
        const resolved = resolveMarkdownImageSrc(href ?? '', mdFilePath);
        if (!resolved) return '';
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img class="md-img" src="${escapeHtml(resolved)}" alt="${escapeHtml(text ?? '')}"${titleAttr} loading="lazy" decoding="async" />`;
      },
    },
  });

  const rawHtml = instance.parse(md) as string;
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    ADD_TAGS: ['button'],
    ADD_ATTR: ['id', 'class', 'type', 'data-code', 'loading', 'decoding'],
  });

  return { html: cleanHtml, headings };
}

function calcReadingMinutes(text: string): number {
  const stripped = text.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.ceil(stripped.length / 360));
}

function filePathToSlug(filePath: string): string {
  const filename = filePath.split('/').pop() ?? filePath;
  return filename.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
}

const rawModules = import.meta.glob('./posts/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const ALL_POSTS: BlogPost[] = Object.entries(rawModules)
  .map(([path, raw]) => {
    const parsed = parseFrontmatter(raw);
    const { html, headings } = renderMarkdown(parsed.body, path);
    return {
      slug: filePathToSlug(path),
      title: parsed.title,
      date: parsed.date,
      category: parsed.category,
      tags: parsed.tags,
      summary: parsed.summary || `${parsed.body.slice(0, 72)}...`,
      readingMinutes: calcReadingMinutes(parsed.body),
      html,
      headings,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export function getAllPosts(): BlogPost[] {
  return ALL_POSTS;
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return ALL_POSTS.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): {
  prev: BlogPost | null;
  next: BlogPost | null;
} {
  const idx = ALL_POSTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_POSTS[idx - 1] : null,
    next: idx < ALL_POSTS.length - 1 ? ALL_POSTS[idx + 1] : null,
  };
}

export function getCategories(): Array<{ name: string; count: number }> {
  const map = new Map<string, number>();
  for (const post of ALL_POSTS) {
    map.set(post.category, (map.get(post.category) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

export function getTags(): string[] {
  const set = new Set<string>();
  for (const post of ALL_POSTS) {
    for (const t of post.tags) set.add(t);
  }
  return Array.from(set);
}

/* ============================================================================
   EXPERIMENTS Markdown Loader (src/content/experiments/{lynnh,nurlme,cunmin18}/*.md)
   ============================================================================ */

/** Per-log custom reader skin (row hover FX + opened sheet theme). */
export type ExperimentSkin = 'matrix' | 'nurl' | 'block';

const EXPERIMENT_SKINS: readonly ExperimentSkin[] = ['matrix', 'nurl', 'block'];

function resolveExperimentSkin(raw: string): ExperimentSkin | undefined {
  const token = raw.trim().toLowerCase() as ExperimentSkin;
  return EXPERIMENT_SKINS.includes(token) ? token : undefined;
}

export interface ExperimentDoc {
  id: string;
  folder: IdentityFolderId;
  skin?: ExperimentSkin;
  order: number;
  code: string;
  title: string;
  status: string;
  period: string;
  description: string;
  summary: string;
  tags: string[];
  icon: string;
  link?: string;
  portalHref?: string;
  portalLabel?: string;
  html: string;
  headings: TocHeading[];
}

export interface ExperimentFolderData {
  id: IdentityFolderId;
  label: string;
  subtitle: string;
  portalHref?: string;
  portalText?: string;
  items: ExperimentDoc[];
}

const FOLDER_META: Array<Omit<ExperimentFolderData, 'items'>> = [
  {
    id: 'LynnH',
    label: 'LynnH',
    subtitle: '想了解一下我捣鼓的小玩意吗？',
  },
  {
    id: 'NurlMe',
    label: 'NurlMe',
    subtitle: '我运营的第一个账号，最有价值的实验品，对我意义非凡。',
    portalHref: '/nurlme',
    portalText: '进入 NurlMe 的归档主页 →',
  },
  {
    id: 'CunMin18',
    label: 'CunMin18',
    subtitle: '我运营的第二个账号，可惜我对该实验品失去兴趣了。',
    portalHref: '/cunmin18',
    portalText: '进入 CunMin18 的主页 →',
  },
];

const rawExperimentModules = import.meta.glob('./experiments/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function resolveExperimentFolder(path: string, explicitFolder: string): IdentityFolderId {
  const token = explicitFolder.trim().toLowerCase();
  if (token === 'nurlme') return 'NurlMe';
  if (token === 'cunmin18') return 'CunMin18';
  if (token === 'lynnh') return 'LynnH';

  const normalized = path.replaceAll('\\', '/').toLowerCase();
  if (normalized.includes('/nurlme/')) return 'NurlMe';
  if (normalized.includes('/cunmin18/')) return 'CunMin18';
  return 'LynnH';
}

const ALL_EXPERIMENTS: ExperimentDoc[] = Object.entries(rawExperimentModules)
  .map(([path, raw]) => {
    const { meta, body } = parseRawFrontmatter(raw);
    const { html, headings } = renderMarkdown(body, path);
    const folder = resolveExperimentFolder(path, strMeta(meta, 'folder', ''));
    const orderNum = Number(strMeta(meta, 'order', '99'));
    const fallbackSlug = (path.split('/').pop() ?? path).replace(/\.md$/, '');
    const link = strMeta(meta, 'link', '');
    const portal = strMeta(meta, 'portal', '');
    const portalLabel = strMeta(meta, 'portalLabel', '');

    return {
      id: strMeta(meta, 'id', fallbackSlug),
      folder,
      skin: resolveExperimentSkin(strMeta(meta, 'skin', '')),
      order: Number.isFinite(orderNum) ? orderNum : 99,
      code: strMeta(meta, 'code', 'LOG'),
      title: strMeta(meta, 'title', fallbackSlug),
      status: strMeta(meta, 'status', '记录'),
      period: strMeta(meta, 'period', ''),
      description: strMeta(meta, 'description', ''),
      summary: strMeta(meta, 'summary', strMeta(meta, 'description', '')),
      tags: listMeta(meta, 'tags'),
      icon: strMeta(meta, 'icon', ''),
      link: link || undefined,
      portalHref: portal || undefined,
      portalLabel: portalLabel || undefined,
      html,
      headings,
    };
  })
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

export function getExperimentFolders(): ExperimentFolderData[] {
  return FOLDER_META.map((meta) => ({
    ...meta,
    items: ALL_EXPERIMENTS.filter((item) => item.folder === meta.id),
  }));
}

export function getExperimentById(id: string): ExperimentDoc | undefined {
  return ALL_EXPERIMENTS.find((item) => item.id === id);
}
