// Renders every route to static HTML (dist/<path>/index.html), plus 404.html, sitemap.xml and robots.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { render, pages, locales, sectionsOf, pageModuleOf } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);
// Inline the (small, ~8 KB gzip) stylesheet so the prerendered HTML paints without a render-blocking request.
let template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g,
  (_, href) => `<style>${fs.readFileSync(path.join(dist, href), 'utf8')}</style>`);
// Hydration is deferred: the HTML already shows the whole page (and every link is a real <a href>), so the page's own
// bytes (HTML, fonts, hero image) get the connection to themselves and the JavaScript starts after the load event, or at
// once on the first tap, click, key press or focus. A tiny boot script (no inline script, so the CSP stays 'self') adds
// modulepreload links for the page's chunks and imports the entry. Measured in Lighthouse and in Chrome: see
// WEBSITE_TEST_REPORT.md. (No font preload either: in Chrome it held the first paint back ~200 ms.)
const mainSrc = template.match(/<script type="module" crossorigin src="(\/assets\/main-[\w-]+\.js)"><\/script>/)?.[1];
if (!mainSrc) throw new Error('entry script not found in dist/index.html');
const entryPreloads = [...template.matchAll(/<link rel="modulepreload" crossorigin href="(\/assets\/[^"]+)">/g)].map(m => m[1]);
template = template.replace(/\s*<script type="module" crossorigin src="[^"]+"><\/script>/, '').replace(/\s*<link rel="modulepreload" crossorigin href="[^"]+">/g, '');
const bootCode = `const el = document.querySelector('script[data-hydrate]');
const files = el.dataset.hydrate.split(' ');
let started = false;
const start = () => {
  if (started) return;
  started = true;
  for (const f of files.slice(1)) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = f; document.head.append(l); }
  import(files[0]);
};
// Wait for both the load event and the first contentful paint: on a fast connection load can come before the
// first paint, and fetching the page code then would compete with it (and Lighthouse counts it into FCP/LCP).
let loaded = document.readyState === 'complete', painted = false;
const check = () => { if (loaded && painted) start(); };
const onLoad = () => { loaded = true; check(); setTimeout(start, 3000); };
try {
  new PerformanceObserver((list, obs) => {
    if (list.getEntriesByName('first-contentful-paint').length) { painted = true; obs.disconnect(); check(); }
  }).observe({ type: 'paint', buffered: true });
} catch { painted = true; }
if (loaded) onLoad(); else addEventListener('load', onLoad, { once: true });
for (const e of ['pointerdown', 'keydown', 'touchstart', 'focusin']) addEventListener(e, start, { once: true, passive: true, capture: true });
`;
const bootFile = `boot-${createHash('sha256').update(bootCode).digest('base64url').slice(0, 8)}.js`;
fs.writeFileSync(path.join(dist, 'assets', bootFile), bootCode);
const assetFiles = fs.readdirSync(path.join(dist, 'assets'));
const textChunk = (l, part) => assetFiles.find(f => new RegExp(`^content-${l}-${part}-[\\w-]+\\.js$`).test(f));
// Page code chunks (src/pages/registry.ts) and their imports, from Vite's manifest; the manifest itself is not published.
const manifestFile = path.join(dist, '.vite', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const entryChunks = new Set(['index.html']);
(function walk(k) { for (const i of manifest[k]?.imports ?? []) if (!entryChunks.has(i)) { entryChunks.add(i); walk(i); } })('index.html');
function pageChunks(name) {
  const key = `src/pages/${name}.tsx`, out = [];
  if (!manifest[key]) throw new Error(`page chunk ${key} not in Vite manifest`);
  (function walk(k) { if (entryChunks.has(k) || out.includes(manifest[k].file)) return; out.push(manifest[k].file); (manifest[k].imports ?? []).forEach(walk); })(key);
  return out;
}
fs.rmSync(path.join(dist, '.vite'), { recursive: true, force: true });
if (!textChunk('vi', 'core') || !textChunk('en', 'core')) throw new Error('content chunks not found in dist/assets (vite.config.ts manualChunks)');
const siteUrl = (process.env.VITE_SITE_URL || 'https://www.conbase.vn').replace(/\/$/, '');

const partialErrors = [];
function write(url, file) {
  const { html, head, lang, partialError } = render(url);
  // Each page must render the same with only the texts the browser loads for it (src/content/split.ts).
  if (partialError) partialErrors.push(`${url}: ${partialError}`);
  // The page's texts (core + its sections, src/content/split.ts) and page code, preloaded by the boot script.
  const files = [...['core', ...sectionsOf(url)].map(part => textChunk(lang, part)), ...pageChunks(pageModuleOf(url))].map(f => '/assets/' + f.replace(/^assets\//, ''));
  const preload = `<script type="module" src="/assets/${bootFile}" data-hydrate="${[mainSrc, ...entryPreloads, ...files].join(' ')}"></script>`;
  const out = template.replace('<html lang="vi">', `<html lang="${lang}">`).replace('<!--head-->', head + preload).replace('<!--app-->', html);
  const target = path.join(dist, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, out);
}

let n = 0;
for (const p of pages) for (const l of locales) { write(p.paths[l], path.join(p.paths[l].slice(1), 'index.html')); n++; }
write('/', 'index.html'); n++;
write('/vi/404', '404.html');
write('/en/404', 'en/404.html'); n += 2;

if (partialErrors.length) {
  console.error(`${partialErrors.length} page(s) need texts that sectionsFor() does not load (src/content/index.ts):\n` + partialErrors.slice(0, 10).join('\n'));
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter(p => !p.noindex).flatMap(p => locales.map(l => {
  const alts = locales.map(a => `    <xhtml:link rel="alternate" hreflang="${a}" href="${siteUrl}${p.paths[a]}"/>`).join('\n');
  return `  <url>\n    <loc>${siteUrl}${p.paths[l]}</loc>\n    <lastmod>${today}</lastmod>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${p.paths.vi}"/>\n  </url>`;
}));
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /vi/cam-on\nDisallow: /en/thank-you\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`prerendered ${n} pages, sitemap with ${urls.length} URLs`);
