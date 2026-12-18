// Cross-browser smoke test (Firefox / WebKit) for the static build – no API needed.
//   BROWSER=firefox|webkit BASE=http://localhost:4173 node e2e/smoke-browsers.mjs
// Checks: key pages render (one h1, no page errors), desktop + mobile menu, form validation, quiz, compare table.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const name = process.env.BROWSER || 'firefox';
const BASE = process.env.BASE || 'http://localhost:4173';
const browser = await pw[name].launch();
let failed = 0;
const record = (label, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  [${name}] ${label}${detail ? ' — ' + detail : ''}`); };

const pages = ['/vi', '/en', '/vi/giai-phap/quan-ly-chi-phi', '/en/industries/mep-contractors', '/vi/bang-gia', '/en/pricing', '/vi/dang-ky-tu-van',
  '/vi/kien-thuc', '/en/insights/construction-cost-control-wbs-cbs', '/vi/so-sanh/conbase-va-excel', '/en/resources', '/vi/chinh-sach-bao-mat', '/vi/giai-phap/quan-ly-cong-viec', '/vi/nen-tang/bao-mat-he-thong', '/en/platform/technology-architecture', '/vi/giai-phap/ai/ai-agent', '/en/solutions/assets-equipment', '/vi/giai-phap/mo-hinh-bim', '/en/solutions/accounting', '/vi/giai-phap/phat-trien-ben-vung-carbon', '/vi/giai-phap/quan-ly-thau-phu', '/en/solutions/document-drawing-management'];
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  for (const p of pages) {
    errors.length = 0;
    const res = await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const h1 = await page.locator('h1').count();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    record(`${vp.width}px ${p}`, res.status() === 200 && h1 === 1 && errors.length === 0 && !overflow, `${res.status()} h1=${h1}${overflow ? ' overflow' : ''} ${errors.join(' | ')}`);
  }
  if (vp.width < 768) {
    await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /menu/i }).first().click();
    const link = page.locator('#mobile-menu a', { hasText: 'Bảng giá' }).first();
    const visible = await link.isVisible().catch(() => false);
    if (visible) { await link.click(); await page.waitForURL(BASE + '/vi/bang-gia'); }
    record('mobile menu opens and navigates', visible && page.url().endsWith('/vi/bang-gia'));
  }
  await ctx.close();
}

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
await page.goto(BASE + '/vi/dang-ky-tu-van', { waitUntil: 'networkidle' });
await page.locator('form button[type=submit]').first().click();
record('lead form: empty submit shows validation', (await page.locator('[aria-invalid=true]').count()) >= 3);
await page.goto(BASE + '/en/pricing', { waitUntil: 'networkidle' });
for (const q of ['size', 'projects', 'entities', 'scope']) await page.locator(`input[name="quiz-${q}"][value="s"]`).check();
record('pricing quiz suggests a package', (await page.getByTestId('quiz-package').innerText()).includes('Standard'));
await page.goto(BASE + '/vi/so-sanh/conbase-va-excel', { waitUntil: 'networkidle' });
record('compare table renders', (await page.locator('[data-testid=compare-table] tbody tr').count()) >= 9);
await browser.close();
console.log(failed ? `${failed} check(s) failed` : 'all smoke checks passed');
process.exit(failed ? 1 : 0);
