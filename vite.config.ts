import { defineConfig } from 'vite';

function normalizeBase(raw?: string): string {
  const trimmed = (raw ?? '/').trim();
  if (!trimmed || trimmed === '/') return '/';
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`;
}

export default defineConfig({
  base: normalizeBase(process.env.VITE_BASE_PATH),
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
