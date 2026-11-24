const RAW_BASE = import.meta.env.BASE_URL || '/';
export const BASE_PREFIX = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/+$/, '');

/**
 * Prefix a root-relative public asset or internal route ('/avatars/a.png' or '/me/blog/')
 * with Vite's BASE_URL so the site works identically on both:
 *  - Custom root domain (https://lynnhma.xyz/me -> BASE_URL = '/')
 *  - GitHub Pages project subpath (https://lynnhma.github.io/LynnH-Cube/me -> BASE_URL = '/LynnH-Cube/')
 */
export function withBase(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  if (!BASE_PREFIX) return path;
  if (path === '/') return `${BASE_PREFIX}/`;
  if (path === BASE_PREFIX || path.startsWith(`${BASE_PREFIX}/`)) return path;
  return `${BASE_PREFIX}${path}`;
}

/**
 * Strip Vite's BASE_URL prefix from a browser pathname so internal route matching
 * always operates on canonical paths ('/me', '/me/experiments', '/me/blog/', '/nurlme', '/cunmin18').
 */
export function stripBase(pathname: string): string {
  const raw = pathname || '/';
  if (!BASE_PREFIX) return raw;
  if (raw === BASE_PREFIX) return '/';
  if (raw.startsWith(`${BASE_PREFIX}/`)) {
    return raw.slice(BASE_PREFIX.length) || '/';
  }
  return raw;
}
