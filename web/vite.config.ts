import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * `virtual:article-meta`: the knowledge-centre article list WITHOUT bodies (title, description, slug, category…),
 * built from src/content/articles/*.json. Article bodies are code-split (one chunk per article) so the main bundle
 * does not grow with every new article; the prerendered HTML still contains the full text.
 */
function articleMeta(): Plugin {
  const id = 'virtual:article-meta', resolved = '\0' + id;
  const dir = path.resolve(__dirname, 'src/content/articles');
  return {
    name: 'conbase-article-meta',
    resolveId: s => (s === id ? resolved : undefined),
    load(s) {
      if (s !== resolved) return;
      const list = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => {
        const file = path.join(dir, f);
        this.addWatchFile(file);
        const { vi, en, ...rest } = JSON.parse(fs.readFileSync(file, 'utf8'));
        const strip = ({ body: _b, faq: _f, ...l }: Record<string, unknown>) => l;
        return { ...rest, vi: strip(vi), en: strip(en) };
      });
      return `export default ${JSON.stringify(list)};`;
    },
  };
}

// Lead API (ASP.NET Core, ../api) runs on :5090 in development; same-origin /api in production (reverse proxy).
export default defineConfig({
  plugins: [react(), articleMeta()],
  server: { port: 5175, proxy: { '/api': 'http://localhost:5090' } },
  build: {
    sourcemap: false, cssCodeSplit: true, assetsInlineLimit: 2048,
    // Admin is a separate, non-indexed entry: its code is never shipped with the public pages.
    rollupOptions: { input: { main: 'index.html', admin: 'admin/index.html' } },
  },
});
