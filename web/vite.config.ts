import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { build as esbuild } from 'esbuild';
import { coreOf, sectionNames, sectionOf } from './src/content/split';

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

/**
 * Per-page texts (see src/content/split.ts). Evaluates src/content/<locale>/index.ts at build time (plain data) and emits
 * `virtual:content/<locale>/core` and `virtual:content/<locale>/<section>`, plus `virtual:content/parts` with every part for
 * the prerender check. The article list stays a real import (it comes from the article-meta virtual module).
 */
function contentSplit(): Plugin {
  const dir = path.resolve(__dirname, 'src/content');
  let cache: Record<string, Promise<{ full: Record<string, unknown>; files: string[] }>> = {};
  const evaluate = (l: string) => (cache[l] ??= (async () => {
    const r = await esbuild({
      entryPoints: [path.join(dir, l, 'index.ts')], bundle: true, write: false, format: 'esm', platform: 'neutral', metafile: true, logLevel: 'silent',
      plugins: [{ name: 'stub-articles', setup(b) {
        b.onResolve({ filter: /^\.\/articles$|^virtual:/ }, a => ({ path: a.path, namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const articles = {}; export default [];', loader: 'js' }));
      } }],
    });
    const code = r.outputFiles[0].text;
    const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
    return { full: mod.default, files: Object.keys(r.metafile!.inputs).filter(f => !f.startsWith('stub:')).map(f => path.resolve(f)) };
  })());
  const parts = async (l: string) => {
    const { full, files } = await evaluate(l);
    return { core: coreOf(full), sections: Object.fromEntries(sectionNames.map(n => [n, sectionOf(full, n)])), files };
  };
  return {
    name: 'conbase-content-split',
    resolveId: s => (s.startsWith('virtual:content/') ? '\0' + s : undefined),
    watchChange(id) { if (id.startsWith(dir)) cache = {}; },
    async load(s) {
      if (!s.startsWith('\0virtual:content/')) return;
      const [l, part] = s.slice('\0virtual:content/'.length).split('/');
      if (l === 'parts') {
        const all = Object.fromEntries(await Promise.all(['vi', 'en'].map(async x => { const p = await parts(x); return [x, { core: p.core, sections: p.sections }]; })));
        return `import { articles as viArticles } from '/src/content/vi/articles.ts';\nimport { articles as enArticles } from '/src/content/en/articles.ts';\n`
          + `const parts = ${JSON.stringify(all)};\nparts.vi.core.articles = viArticles; parts.en.core.articles = enArticles;\nexport default parts;`;
      }
      const p = await parts(l);
      p.files.forEach(f => this.addWatchFile(f));
      if (part === 'core') return `import { articles } from '/src/content/${l}/articles.ts';\nexport default { ...${JSON.stringify(p.core)}, articles };`;
      if (!(part in p.sections)) this.error(`unknown content section ${part}`);
      return `export default ${JSON.stringify(p.sections[part as keyof typeof p.sections])};`;
    },
  };
}

// Lead API (ASP.NET Core, ../api) runs on :5090 in development; same-origin /api in production (reverse proxy).
export default defineConfig({
  plugins: [react(), articleMeta(), contentSplit()],
  server: { port: 5175, proxy: { '/api': 'http://localhost:5090' } },
  build: {
    sourcemap: false, manifest: true, cssCodeSplit: false, // one stylesheet, inlined into every prerendered page (scripts/prerender.mjs); split CSS made the JS re-fetch it assetsInlineLimit: 2048,
    // Admin is a separate, non-indexed entry: its code is never shipped with the public pages.
    rollupOptions: {
      input: { main: 'index.html', admin: 'admin/index.html' },
      // Text chunks named content-<locale>-<part>-<hash>.js so the prerender can preload the right ones per page.
      output: {
        manualChunks: id => {
          if (id.startsWith('\0virtual:content/') && !id.endsWith('/parts')) return 'content-' + id.slice('\0virtual:content/'.length).replace('/', '-');
          // Icons and the small components most pages share: one chunk each instead of a dozen tiny requests.
          if (id.includes('/node_modules/lucide-react/')) return 'icons';
          if (/\/src\/components\/(Shot|Breadcrumbs|PageHero|CtaBand|cards|ui|icons|brandGlyphs|Logo)\.tsx$/.test(id)) return 'shared';
          return undefined;
        },
      },
    },
  },
});
