// Renders every article figure (type "figure" blocks in src/content/articles/*.json) to WebP:
//   public/images/articles/<key>-<id>-<locale>.webp (1760 px) and ...-880.webp (880 px),
// and writes their sizes to src/content/article-figures.json (used for width/height on <img>, no layout shift).
// Usage: npm run articles:figures [-- <article-key>]
// Needs Playwright (Chromium) and ImageMagick `convert` with WebP support.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/images/articles');
const manifestPath = path.join(root, 'src/content/article-figures.json');
const only = process.argv[2];
fs.mkdirSync(outDir, { recursive: true });

const server = await createServer({ root, configFile: path.join(root, 'vite.config.ts'), server: { port: 5199, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-fig-'));
const problems = [];
let count = 0;
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto(`http://localhost:5199/figures.html${only ? `?key=${encodeURIComponent(only)}` : ''}`);
  await page.waitForFunction(() => typeof window.__figuresReady === 'number');
  await page.evaluate(() => document.fonts.ready);
  const shots = await page.locator('[data-shot]').all();
  const seen = new Set();
  for (const el of shots) {
    const [key, id, locale] = (await el.getAttribute('data-shot')).split('|');
    const name = `${key}-${id}-${locale}`;
    if (seen.has(name)) { problems.push(`${name}: duplicate figure id`); continue; }
    seen.add(name);
    // Text that does not fit its box is a content problem: report it instead of shipping a clipped image.
    const overflow = await el.evaluate(n => [...n.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').length
      + [...n.querySelectorAll('span,div,li,th,td,h2,p')].filter(e => e.getBoundingClientRect().right > n.getBoundingClientRect().right + 1).length);
    const box = await el.boundingBox();
    if (overflow) problems.push(`${name}: ${overflow} element(s) overflow`);
    if (box.height > 1300) problems.push(`${name}: very tall (${Math.round(box.height)} px)`);
    const png = path.join(tmp, `${name}.png`);
    await el.screenshot({ path: png });
    const big = path.join(outDir, `${name}.webp`), small = path.join(outDir, `${name}-880.webp`);
    execFileSync('convert', [png, '-strip', '-quality', '90', '-define', 'webp:method=6', big]);
    execFileSync('convert', [png, '-resize', '880x', '-strip', '-quality', '88', '-define', 'webp:method=6', small]);
    const [w, h] = execFileSync('identify', ['-format', '%w %h', big]).toString().split(' ').map(Number);
    manifest[`/images/articles/${name}.webp`] = [w, h];
    count++;
  }
  // Drop images whose figure no longer exists (full runs only).
  if (!only) {
    for (const p of Object.keys(manifest)) {
      const name = path.basename(p, '.webp');
      if (!seen.has(name)) {
        delete manifest[p];
        for (const f of [`${name}.webp`, `${name}-880.webp`]) fs.rmSync(path.join(outDir, f), { force: true });
      }
    }
  }
  fs.writeFileSync(manifestPath, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
for (const p of problems) console.warn(`warn  ${p}`);
console.log(`rendered ${count} figure images${problems.length ? `, ${problems.length} warnings` : ''}`);
if (problems.some(p => p.includes('overflow') || p.includes('duplicate'))) process.exitCode = 1;
