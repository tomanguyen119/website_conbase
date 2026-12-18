// Renders a 1200×630 Open Graph image per article and locale:
//   public/images/og/<article-key>-<locale>.jpg
// Left: brand panel with category + title; right: the article's REAL cover screenshot (content/shots.ts).
// Usage: npm run articles:og [-- <article-key>]   (needs Playwright Chromium). Skips images that already exist unless --force.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/images/og');
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find(a => !a.startsWith('--'));
fs.mkdirSync(outDir, { recursive: true });

const shotsSrc = fs.readFileSync(path.join(root, 'src/content/shots.ts'), 'utf8');
const shotFiles = Object.fromEntries([...shotsSrc.matchAll(/(\w+): '([\w/-]+)'/g)].map(m => [m[1], m[2]]));
const dataUri = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
const logo = dataUri(path.join(root, 'public/images/branding/conbase-logo-white.png'), 'image/png');
const fontCss = ['@fontsource-variable/inter/index.css', '@fontsource-variable/manrope/index.css']
  .map(f => {
    // Inline the latin + vietnamese subsets as data URIs (file:// URLs are blocked in setContent pages).
    const p = require.resolve(f);
    return fs.readFileSync(p, 'utf8').split('/*').filter(b => /latin|vietnamese/.test(b)).map(b => '/*' + b)
      .join('').replace(/url\(\.\/files\/([^)]+)\)/g, (_, n) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(path.dirname(p), 'files', n)).toString('base64')})`);
  }).join('\n');
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

const dir = path.join(root, 'src/content/articles');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let made = 0, skipped = 0;
try {
  for (const f of files) {
    const a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (only && a.key !== only) continue;
    const shot = shotFiles[a.cover];
    if (!shot) throw new Error(`${a.key}: unknown cover shot ${a.cover}`);
    const shotPath = path.join(root, `public/images/product/${shot}${a.cover.startsWith('mobile') ? '' : '-800'}.webp`);
    for (const locale of ['vi', 'en']) {
      const out = path.join(outDir, `${a.key}-${locale}.jpg`);
      if (!force && fs.existsSync(out)) { skipped++; continue; }
      const t = a[locale];
      const len = t.title.length;
      const size = len > 95 ? 40 : len > 70 ? 46 : 52;
      await page.setContent(`<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><style>${fontCss}
        * { margin: 0; box-sizing: border-box; }
        body { width: 1200px; height: 630px; overflow: hidden; background: #082653; font-family: 'Inter Variable', sans-serif; color: #fff; position: relative; }
        .glow { position: absolute; left: -160px; bottom: -220px; width: 620px; height: 620px; border-radius: 50%; background: radial-gradient(circle, rgba(255,138,0,.35), transparent 65%); }
        .left { position: absolute; left: 64px; top: 56px; bottom: 56px; width: 600px; display: flex; flex-direction: column; }
        .logo { height: 46px; width: auto; align-self: flex-start; }
        .cat { margin-top: auto; color: #FF8A00; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; font-size: 19px; }
        h1 { font-family: 'Manrope Variable', sans-serif; font-weight: 800; font-size: ${size}px; line-height: 1.14; margin-top: 14px; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
        .site { margin-top: 26px; font-size: 19px; color: rgba(255,255,255,.75); }
        .shot { position: absolute; left: 712px; top: 70px; width: 760px; border-radius: 14px; box-shadow: 0 30px 60px rgba(0,0,0,.45); border: 6px solid rgba(255,255,255,.12); }
        .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(90deg, #0B3D91, #FF8A00); }
      </style></head><body><div class="glow"></div>
        <img class="shot" src="${dataUri(shotPath, 'image/webp')}" alt="">
        <div class="left"><img class="logo" src="${logo}" alt="ConBase">
          <p class="cat">${esc(t.category)}</p><h1>${esc(t.title)}</h1><p class="site">www.conbase.vn · ${locale === 'vi' ? 'Kiến thức' : 'Insights'}</p></div>
        <div class="bar"></div></body></html>`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
      made++;
    }
  }
} finally { await browser.close(); }
console.log(`OG images: ${made} rendered, ${skipped} already present → public/images/og/`);
