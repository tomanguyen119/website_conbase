import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Knowledge-centre article data from src/content/articles/*.json, split so the main bundle stays small:
 * - `virtual:article-index`: key, slugs and dates only (needed by the router for every page);
 * - `virtual:article-meta-vi` / `virtual:article-meta-en`: one language's list WITHOUT bodies (title, description, category…),
 *   bundled with that language's content chunk. Bodies are code-split per article; the prerendered HTML has the full text.
 * Scheduled publishing: an article whose `published` date is after the build date (or PUBLISH_DATE=yyyy-mm-dd) is left out.
 */
export const publishDate = () => process.env.PUBLISH_DATE || new Date().toISOString().slice(0, 10);
function articleMeta(): Plugin {
  const ids = ['virtual:article-index', 'virtual:article-meta-vi', 'virtual:article-meta-en'];
  const dir = path.resolve(__dirname, 'src/content/articles');
  return {
    name: 'conbase-article-meta',
    resolveId: s => (ids.includes(s) ? '\0' + s : undefined),
    load(s) {
      const id = s.startsWith('\0') ? s.slice(1) : '';
      if (!ids.includes(id)) return;
      const today = publishDate();
      const list = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => {
        const file = path.join(dir, f);
        this.addWatchFile(file);
        return JSON.parse(fs.readFileSync(file, 'utf8'));
      }).filter(a => a.published <= today);
      if (id === 'virtual:article-index') {
        return `export default ${JSON.stringify(list.map(a => ({ key: a.key, published: a.published, updated: a.updated, vi: a.vi.slug, en: a.en.slug })))};`;
      }
      const l = id.endsWith('-vi') ? 'vi' : 'en';
      const out = list.map(({ vi, en, ...rest }) => {
        const { body: _b, faq: _f, slug: _s, ...m } = l === 'vi' ? vi : en;
        return { ...rest, ...m };
      });
      return `export default ${JSON.stringify(out)};`;
    },
  };
}

// Lead API (ASP.NET Core, ../api) runs on :5090 in development; same-origin /api in production (reverse proxy).
export default defineConfig({
  plugins: [react(), articleMeta()],
  server: { port: 5175, proxy: { '/api': 'http://localhost:5090' } },
  build: {
    sourcemap: false, cssCodeSplit: false, // one stylesheet, inlined into every prerendered page (scripts/prerender.mjs); split CSS made the JS re-fetch it assetsInlineLimit: 2048,
    // Admin is a separate, non-indexed entry: its code is never shipped with the public pages.
    rollupOptions: { input: { main: 'index.html', admin: 'admin/index.html' } },
  },
});
