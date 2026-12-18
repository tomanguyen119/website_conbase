// Renders every route to static HTML (dist/<path>/index.html), plus 404.html, sitemap.xml and robots.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { render, pages, locales } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);
// Inline the (small, ~8 KB gzip) stylesheet so the prerendered HTML paints without a render-blocking request.
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g,
  (_, href) => `<style>${fs.readFileSync(path.join(dist, href), 'utf8')}</style>`)
  // No font preload on purpose: measured in Chrome (Slow 4G, 4× CPU) it held the first paint back ~200 ms while the
  // subset fonts arrived no sooner. The HTML already shows the whole page; the scripts only hydrate it. Low priority lets the fonts and the hero image
  // (the first paint) take the bandwidth first on slow connections.
  .replace(/<script type="module" crossorigin/g, '<script type="module" fetchpriority="low" crossorigin')
  .replace(/<link rel="modulepreload" crossorigin/g, '<link rel="modulepreload" fetchpriority="low" crossorigin');
const assetFiles = fs.readdirSync(path.join(dist, 'assets'));
const localeChunks = Object.fromEntries(['vi', 'en'].map(l => [l, assetFiles.find(f => new RegExp(`^${l}-[\\w-]+\\.js$`).test(f))]));
const siteUrl = (process.env.VITE_SITE_URL || 'https://www.conbase.vn').replace(/\/$/, '');

function write(url, file) {
  const { html, head, lang } = render(url);
  // Preload the page's language chunk (content/{vi,en}) so hydration does not wait for an extra round trip.
  const preload = localeChunks[lang] ? `<link rel="modulepreload" fetchpriority="low" crossorigin href="/assets/${localeChunks[lang]}">` : '';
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

const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter(p => !p.noindex).flatMap(p => locales.map(l => {
  const alts = locales.map(a => `    <xhtml:link rel="alternate" hreflang="${a}" href="${siteUrl}${p.paths[a]}"/>`).join('\n');
  return `  <url>\n    <loc>${siteUrl}${p.paths[l]}</loc>\n    <lastmod>${today}</lastmod>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${p.paths.vi}"/>\n  </url>`;
}));
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /vi/cam-on\nDisallow: /en/thank-you\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`prerendered ${n} pages, sitemap with ${urls.length} URLs`);
