// End-to-end checks for the ConBase website. Run against a production build:
//   npm run build && node scripts/serve.mjs &   (API on :5090, see docs/DEPLOYMENT.md)
//   BASE=http://localhost:4173 ADMIN_EMAIL=... ADMIN_PASSWORD=... node e2e/run-all.mjs
// Writes e2e/results/results.json + screenshots. Exit code 1 when any check fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
// CommonJS require so a globally installed Playwright (NODE_PATH) also works.
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'e2e', 'results');
fs.mkdirSync(path.join(out, 'screens'), { recursive: true });
const BASE = process.env.BASE || 'http://localhost:4173';
const SITE = (process.env.SITE_URL || 'https://www.conbase.vn').replace(/\/$/, '');
const results = [];
const record = (suite, name, ok, detail = '') => { results.push({ suite, name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  [${suite}] ${name}${detail ? ' — ' + detail : ''}`); };
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const run = async (suite, fn) => { if (only && !only.includes(suite)) return; try { await fn(); } catch (e) { record(suite, 'suite crashed', false, e.stack?.split('\n').slice(0, 3).join(' | ')); } };

const sitemap = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE, ''));
const allPaths = ['/', ...sitemapPaths, '/vi/cam-on', '/en/thank-you'];

const browser = await chromium.launch();

// 1. Every URL: status, single h1, SEO head, JSON-LD, console errors, images.
await run('pages', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const links = new Set();
  for (const p of allPaths) {
    const errors = [];
    const onConsole = m => { if (m.type() === 'error') errors.push(m.text()); };
    const onPageError = e => errors.push(e.message);
    page.on('console', onConsole); page.on('pageerror', onPageError);
    const res = await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const info = await page.evaluate(() => ({
      lang: document.documentElement.lang, title: document.title, h1: document.querySelectorAll('h1').length,
      desc: document.querySelector('meta[name=description]')?.getAttribute('content') || '',
      canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href') || '',
      robots: document.querySelector('meta[name=robots]')?.getAttribute('content') || '',
      hreflang: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l => l.getAttribute('hreflang')),
      og: !!document.querySelector('meta[property="og:image"]'), twitter: !!document.querySelector('meta[name="twitter:card"]'),
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent),
      links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
      imgs: [...document.images].map(i => ({ src: i.currentSrc || i.src, alt: i.getAttribute('alt'), lazy: i.loading })),
      bodyText: document.body.innerText,
    }));
    page.off('console', onConsole); page.off('pageerror', onPageError);
    info.links.filter(h => h.startsWith('/')).forEach(h => links.add(h.split('#')[0]));
    const noindex = info.robots.includes('noindex');
    const problems = [];
    if (res.status() !== 200) problems.push(`status ${res.status()}`);
    if (info.h1 !== 1) problems.push(`${info.h1} h1`);
    if (!info.title || info.title.length > 110) problems.push(`title length ${info.title.length}`);
    if (info.desc.length < 50 || info.desc.length > 320) problems.push(`description length ${info.desc.length}`);
    const expectLang = p.startsWith('/en') ? 'en' : 'vi';
    if (info.lang !== expectLang) problems.push(`lang=${info.lang}`);
    if (!noindex) {
      const expectCanon = SITE + (p === '/' ? '/vi' : p);
      if (info.canonical !== expectCanon) problems.push(`canonical ${info.canonical}`);
      for (const h of ['vi', 'en', 'x-default']) if (!info.hreflang.includes(h)) problems.push(`missing hreflang ${h}`);
      if (!info.og || !info.twitter) problems.push('missing OG/Twitter');
      try { const g = info.ld.map(t => JSON.parse(t)); if (!g.length) problems.push('no JSON-LD'); } catch { problems.push('invalid JSON-LD'); }
    }
    if (errors.length) problems.push(`console: ${errors.join(' | ').slice(0, 200)}`);
    const badAlt = info.imgs.filter(i => i.alt === null);
    if (badAlt.length) problems.push(`${badAlt.length} img without alt`);
    // no mixed language: English pages must not contain common Vietnamese UI words, and vice versa
    if (expectLang === 'en' && /(Đăng ký tư vấn|Giải pháp|Trang chủ|Ngành nghề)/.test(info.bodyText)) problems.push('Vietnamese UI text on EN page');
    if (expectLang === 'vi' && /(Request a Consultation|Book a Demo|Solutions|Industries)\b/.test(info.bodyText)) problems.push('English UI text on VI page');
    record('pages', p, problems.length === 0, problems.join('; '));
  }
  // broken internal links
  const broken = [];
  for (const l of links) { const r = await page.request.get(BASE + l, { maxRedirects: 0 }); if (r.status() !== 200) broken.push(`${l} → ${r.status()}`); }
  record('links', `${links.size} unique internal links return 200`, broken.length === 0, broken.join(', '));
  // every product image referenced by the content exists and is WebP
  const shots = fs.readFileSync(path.join(root, 'src', 'content', 'shots.ts'), 'utf8');
  const files = [...shots.matchAll(/'([a-z-]+\/conbase-[a-z0-9-]+)'/g)].map(m => m[1]);
  const missing = [];
  for (const f of files) for (const suf of f.includes('mobile') ? [''] : ['', '-800']) {
    const r = await page.request.get(`${BASE}/images/product/${f}${suf}.webp`);
    if (r.status() !== 200 || !(r.headers()['content-type'] || '').includes('webp')) missing.push(f + suf);
  }
  record('images', `${files.length} screenshots (+800w variants) served as WebP`, missing.length === 0, missing.join(', '));
  // every article illustration (rendered concept diagram) exists in both sizes and is WebP
  const figs = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'src', 'content', 'article-figures.json'), 'utf8')));
  const missingFigs = [];
  for (const f of figs) for (const u of [f, f.replace(/\.webp$/, '-880.webp')]) {
    const r = await page.request.get(BASE + u);
    if (r.status() !== 200 || !(r.headers()['content-type'] || '').includes('webp')) missingFigs.push(u);
  }
  record('images', `${figs.length} article illustrations (+880w variants) served as WebP`, figs.length > 0 && missingFigs.length === 0, missingFigs.slice(0, 10).join(', '));
  // Brand film on the home page: nothing downloads before play; the file is served with byte ranges (Safari) and plays.
  await page.goto(BASE + '/vi');
  const film = page.getByTestId('brand-video');
  const preload = await film.locator('video').getAttribute('preload');
  const range = await page.request.get(BASE + '/media/conbase-tvc.mp4', { headers: { Range: 'bytes=0-1023' } });
  await film.getByRole('button', { name: /Xem video/ }).click();
  await page.waitForFunction(() => { const v = document.querySelector('[data-testid=brand-video] video'); return v && v.currentTime > 0.5 && !v.paused; }, null, { timeout: 15000 }).catch(() => {});
  const playing = await film.locator('video').evaluate(v => v.currentTime > 0.5 && !v.paused && v.controls);
  record('pages', 'home brand film: preload=none, 206 byte ranges, plays with controls after the play button', preload === 'none' && range.status() === 206 && range.headers()['content-type'] === 'video/mp4' && playing, `preload=${preload} status=${range.status()} playing=${playing}`);
  // Legal entity (business registration): about page, footer and the privacy policy name the same company and tax code.
  await page.goto(BASE + '/vi/gioi-thieu');
  const offices = await page.getByTestId('about-offices').locator('li').count();
  const officeLead = await page.locator('section[aria-labelledby=h-offices]').innerText();
  const footLegal = await page.getByTestId('footer-legal').innerText();
  record('pages', 'about + footer name Công ty TNHH Công nghệ xFlow with tax code and head office', offices === 4 && /Công ty TNHH Công nghệ xFlow[\s\S]*0319263941/.test(officeLead) && /Rio Vista/.test(officeLead) && /0319263941/.test(footLegal), `${offices} offices`);
  // Product catalog: open (no form) on home and resources, both languages served as PDF.
  await page.goto(BASE + '/vi');
  const catHref = await page.getByTestId('catalog-home').getByTestId('catalog-view').getAttribute('href');
  const catVi = await page.request.head(BASE + '/resources/conbase-catalog-vi.pdf');
  const catEn = await page.request.head(BASE + '/resources/conbase-catalog-en.pdf');
  await page.goto(BASE + '/en/resources');
  const catEnHref = await page.getByTestId('catalog-resources').getByTestId('catalog-view').getAttribute('href');
  record('pages', 'catalog: home (VI) and resources (EN) link the open PDF catalog; both PDFs are served', catHref === '/resources/conbase-catalog-vi.pdf' && catEnHref === '/resources/conbase-catalog-en.pdf'
    && catVi.status() === 200 && /pdf/.test(catVi.headers()['content-type'] ?? '') && catEn.status() === 200, `${catHref} ${catEnHref} ${catVi.status()} ${catEn.status()}`);
  // Official contact: call button in the mobile bar, hotline in the header, phone + e-mail in the footer.
  {
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mp = await m.newPage(); await mp.goto(BASE + '/vi');
    const call = await mp.locator('a[href="tel:0988849119"]').count();
    await m.close();
    await page.goto(BASE + '/vi');
    const head = await page.getByTestId('header-phone').getAttribute('href').catch(() => null);
    const mail = await page.locator('footer a[href="mailto:danh.nguyen@hronline.vn"]').count();
    record('pages', 'contact: tel:0988849119 call button on mobile, header hotline, footer e-mail', call >= 2 && head === 'tel:0988849119' && mail === 1, `mobile tel links=${call} header=${head} footer mail=${mail}`);
  }
  const r404 = await page.request.get(BASE + '/vi/khong-ton-tai');
  record('pages', 'unknown URL returns 404 page', r404.status() === 404 && (await r404.text()).includes('noindex'));
  await ctx.close();
});

// 2. Language switch keeps the equivalent page.
await run('i18n', async () => {
  const page = await browser.newPage();
  const pairs = [['/vi', '/en'], ['/vi/giai-phap/du-toan', '/en/solutions/estimation'], ['/vi/nganh-nghe/ha-tang', '/en/industries/infrastructure'],
    ['/vi/kien-thuc/erp-xay-dung-la-gi', '/en/insights/what-is-construction-erp'], ['/vi/dang-ky-tu-van', '/en/request-consultation'], ['/vi/gioi-thieu', '/en/about']];
  for (const [vi, en] of pairs) {
    await page.goto(BASE + vi, { waitUntil: 'networkidle' });
    await page.locator('header').getByRole('link', { name: /tiếng Anh|English/i }).first().click();
    await page.waitForURL(BASE + en);
    await page.waitForFunction(() => document.documentElement.lang === 'en', null, { timeout: 5000 }).catch(() => {});
    const lang1 = await page.evaluate(() => document.documentElement.lang);
    await page.locator('header').getByRole('link', { name: /Vietnamese|tiếng Việt/i }).first().click();
    await page.waitForURL(BASE + vi);
    await page.waitForFunction(() => document.documentElement.lang === 'vi', null, { timeout: 5000 }).catch(() => {});
    const lang2 = await page.evaluate(() => document.documentElement.lang);
    record('i18n', `${vi} ⇄ ${en}`, lang1 === 'en' && lang2 === 'vi', `${lang1}/${lang2}`);
  }
  await page.close();
});

// 3. Lead forms: validation, submission, thank-you page, data stored, admin workflow.
await run('form', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/vi/dang-ky-tu-van?utm_source=e2e&utm_medium=test&utm_campaign=website-qa', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'ĐĂNG KÝ TƯ VẤN NGAY' }).click();
  const alert = await page.getByRole('alert').innerText();
  const invalid = await page.locator('[aria-invalid=true]').count();
  record('form', 'empty submit shows validation errors', alert.length > 0 && invalid >= 6, `${invalid} invalid fields`);
  await page.fill('#f-email', 'khong-hop-le');
  await page.fill('#f-phone', '12');
  await page.getByRole('button', { name: 'ĐĂNG KÝ TƯ VẤN NGAY' }).click();
  record('form', 'invalid email / phone rejected client-side', (await page.locator('#err-email').innerText()).length > 0 && (await page.locator('#err-phone').innerText()).length > 0);

  const marker = 'E2E Kiểm thử ' + Date.now();
  await page.fill('#f-fullName', marker);
  await page.fill('#f-companyName', 'Công ty Demo E2E');
  await page.fill('#f-jobTitle', 'Giám đốc dự án');
  await page.fill('#f-phone', '0901 234 567');
  await page.fill('#f-email', 'e2e@example.test');
  await page.selectOption('#f-industry', 'CONTRACTOR');
  await page.selectOption('#f-companySize', '51-200');
  await page.selectOption('#f-activeProjects', '6-20');
  await page.selectOption('#f-contactTime', 'MORNING');
  await page.getByLabel('Dự toán').check();
  await page.getByLabel('Quản lý chi phí').check();
  await page.fill('#f-requirements', 'Kiểm thử tự động – vui lòng bỏ qua.');
  await page.locator('#f-consent').check();
  await page.waitForTimeout(2100); // the anti-bot minimum fill time
  await page.getByRole('button', { name: 'ĐĂNG KÝ TƯ VẤN NGAY' }).click();
  await page.waitForURL(BASE + '/vi/cam-on', { timeout: 15000 });
  const code = await page.getByTestId('lead-code').innerText();
  record('form', 'consultation submitted → thank-you page with lead code', /^LD-\d{4}-\d{6}$/.test(code), code);
  await page.screenshot({ path: path.join(out, 'screens', 'thank-you.png') });

  // demo booking in English, preselected module from a solution page CTA
  await page.goto(BASE + '/en/solutions/cost-management', { waitUntil: 'networkidle' });
  await page.locator('main').getByRole('link', { name: 'Book a Demo' }).first().click();
  await page.waitForURL(/\/en\/book-a-demo\?module=COST/);
  await page.waitForTimeout(300);
  const preChecked = await page.locator('input[name=modules][value=COST]').isChecked();
  record('form', 'solution CTA preselects the module', preChecked);
  await page.fill('#f-fullName', marker + ' EN');
  await page.fill('#f-companyName', 'Demo Co E2E');
  await page.fill('#f-phone', '+84 901 234 568');
  await page.fill('#f-email', 'e2e-en@example.test');
  await page.selectOption('#f-industry', 'MEP');
  await page.selectOption('#f-companySize', '1-50');
  await page.locator('#f-consent').check();
  await page.waitForTimeout(2100);
  await page.getByRole('button', { name: 'BOOK A DEMO' }).click();
  await page.waitForURL(BASE + '/en/thank-you', { timeout: 15000 });
  const code2 = await page.getByTestId('lead-code').innerText();
  record('form', 'demo booking (EN) submitted', /^LD-/.test(code2), code2);

  // pricing page: menu link, 4 packages, no fixed prices, card CTA preselects the package on the quote form
  await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
  await page.locator('header nav').getByRole('link', { name: 'Bảng giá' }).click();
  await page.waitForURL(BASE + '/vi/bang-gia');
  await page.getByTestId('package-corporate').waitFor();
  const cards = await page.locator('[data-testid^=package-]').count();
  record('pricing', 'header "Bảng giá" opens /vi/bang-gia with 4 package cards', cards === 4, `${cards} cards`);
  const mainText = await page.locator('main').innerText();
  const price = mainText.match(/\d[\d.,]*\s*(đ\b|₫|VNĐ|VND|USD|triệu đồng|tỷ đồng)|\$\s?\d/i);
  record('pricing', 'no fixed price shown on the pricing page', !price, price ? price[0] : '');
  record('pricing', 'comparison table + perpetual licence + cost structure A–E present',
    (await page.locator('table th[scope=row]').count()) === 10 && mainText.includes('Cấp phép vĩnh viễn') && /Bảo trì & hỗ trợ/.test(mainText));
  await page.getByTestId('package-enterprise').getByRole('link', { name: 'Tư vấn giải pháp Enterprise' }).click();
  await page.waitForURL(BASE + '/vi/bang-gia/nhan-bao-gia?package=enterprise');
  await page.waitForTimeout(300);
  const pk = await page.locator('#f-package').inputValue();
  record('pricing', 'Enterprise card CTA opens the quote form with "Gói quan tâm" = Enterprise', pk === 'ENTERPRISE', pk);
  await page.fill('#f-fullName', marker + ' Báo giá');
  await page.fill('#f-companyName', 'Tổng công ty Demo E2E');
  await page.fill('#f-jobTitle', 'Giám đốc tài chính');
  await page.fill('#f-phone', '0901 234 569');
  await page.fill('#f-email', 'e2e-quote@example.test');
  await page.selectOption('#f-industry', 'GENERAL_CONTRACTOR');
  await page.selectOption('#f-companySize', '201-500');
  await page.selectOption('#f-activeProjects', '21-50');
  await page.selectOption('#f-legalEntities', '2-3');
  await page.getByLabel('Quản lý chi phí').check();
  await page.fill('#f-requirements', 'Kiểm thử tự động báo giá – vui lòng bỏ qua.');
  await page.locator('#f-consent').check();
  await page.waitForTimeout(2100);
  await page.getByRole('button', { name: 'GỬI YÊU CẦU BÁO GIÁ' }).click();
  await page.waitForURL(BASE + '/vi/cam-on', { timeout: 15000 });
  const quoteCode = await page.getByTestId('lead-code').innerText();
  const thanks = await page.getByTestId('thanks-text').innerText();
  record('pricing', 'quote submitted → thank-you message for quote requests', /^LD-/.test(quoteCode) && thanks.includes('khảo sát nhu cầu'), quoteCode);
  await page.goto(BASE + '/en/pricing', { waitUntil: 'networkidle' });
  await page.getByTestId('package-professional').getByRole('link', { name: 'Request a Quote' }).click();
  await page.waitForURL(BASE + '/en/pricing/request-a-quote?package=professional');
  await page.waitForTimeout(300);
  record('pricing', 'EN Professional card → quote form preselects Professional', (await page.locator('#f-package').inputValue()) === 'PROFESSIONAL');

  // data checks through the protected admin API
  const anon = await page.request.get(BASE + '/api/admin/leads');
  record('security', 'lead list without login → 401', anon.status() === 401, String(anon.status()));
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const admin = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const ap = await admin.newPage();
    await ap.goto(BASE + '/admin');
    await ap.fill('#a-email', process.env.ADMIN_EMAIL);
    await ap.fill('#a-pass', process.env.ADMIN_PASSWORD);
    await ap.getByRole('button', { name: 'Đăng nhập' }).click();
    await ap.getByRole('button', { name: code }).click();
    await ap.locator('aside h2', { hasText: marker }).waitFor();
    const detail = await ap.locator('aside').innerText();
    const okAttr = detail.includes('e2e / test / website-qa') && detail.includes('2026-12-v2') && detail.includes('COST');
    record('form', 'lead stored with attribution (UTM, landing page, consent)', okAttr, okAttr ? '' : detail.replace(/\s+/g, ' ').slice(0, 600));
    await ap.locator('aside select').first().selectOption('CONTACTED');
    await ap.getByText('Mới → Đã liên hệ').waitFor();
    await ap.fill('aside input[aria-label="Nội dung"]', 'Đã gọi điện – E2E');
    await ap.getByRole('button', { name: 'Lưu' }).click();
    await ap.getByText('Đã gọi điện – E2E').first().waitFor();
    record('form', 'admin: status change + contact history recorded', true);
    await ap.getByRole('button', { name: quoteCode }).click();
    await ap.locator('aside h2', { hasText: 'Báo giá' }).waitFor();
    const qd = await ap.locator('aside').innerText();
    record('pricing', 'quote lead stored with package, legal entities and source "Pricing Page"', qd.includes('QUOTE') && qd.includes('ENTERPRISE') && qd.includes('2-3') && qd.includes('Pricing Page'),
      qd.replace(/\s+/g, ' ').slice(0, 400));
    await ap.screenshot({ path: path.join(out, 'screens', 'admin.png') });
    const robots = await ap.evaluate(() => document.querySelector('meta[name=robots]')?.getAttribute('content'));
    record('security', '/admin is noindex', robots === 'noindex, nofollow');
    await admin.close();
  } else record('form', 'admin checks skipped (ADMIN_EMAIL/ADMIN_PASSWORD not set)', false);
  await ctx.close();
});

// 3b. Conversion features: callback, package quiz, gated resources, compare page, article CTA, OG images, admin filters + CSV.
await run('growth', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  // callback form (pricing page final section)
  await page.goto(BASE + '/vi/bang-gia', { waitUntil: 'networkidle' });
  const cb = page.getByTestId('callback-pricing');
  await cb.getByRole('button', { name: 'Gọi lại cho tôi' }).click();
  const cbErrors = await cb.locator('p.text-amber-200, p.text-red-700').count();
  record('growth', 'callback: empty submit shows field errors, nothing sent', cbErrors >= 3, String(cbErrors));
  await cb.locator('input[name=fullName]').fill('E2E Gọi lại');
  await cb.locator('input[name=phone]').fill('0901 234 567');
  await cb.locator('input[type=checkbox]').check();
  await page.waitForTimeout(1600); // anti-bot minimum time on form
  await cb.getByRole('button', { name: 'Gọi lại cho tôi' }).click();
  const done = page.getByTestId('callback-done-pricing');
  await done.waitFor();
  const cbCode = (await done.innerText()).match(/LD-[\w-]+/)?.[0];
  record('growth', 'callback: name + phone submitted → request code shown inline', !!cbCode, cbCode ?? '');

  // package quiz
  const quiz = page.getByTestId('pricing-quiz');
  const pending = await page.getByTestId('quiz-package').count();
  for (const [q, v] of [['size', 'l'], ['projects', 'm'], ['entities', 'm'], ['scope', 'm']]) await quiz.locator(`input[name="quiz-${q}"][value="${v}"]`).check();
  const rec = await page.getByTestId('quiz-package').innerText();
  record('growth', 'quiz: no suggestion before all answers; 201–1,000 staff → Enterprise', pending === 0 && rec.includes('Enterprise'), rec);
  const quizText = await page.getByTestId('quiz-result').innerText();
  record('growth', 'quiz: result shows no price', !/(₫|VNĐ|VND|\d{1,3}([.,]\d{3}){2,})/.test(quizText));
  await page.getByTestId('quiz-result').getByRole('link').click();
  await page.waitForURL(/\/vi\/bang-gia\/nhan-bao-gia\?package=enterprise$/);
  await page.locator('#f-package').waitFor();
  record('growth', 'quiz CTA opens the quote form with the suggested package', (await page.locator('#f-package').inputValue()) === 'ENTERPRISE');

  // gated resources
  await page.goto(BASE + '/vi/tai-lieu', { waitUntil: 'networkidle' });
  const before = await page.getByTestId('resource-download-cost-control-checklist').count();
  const rf = page.getByTestId('resource-form-cost-control-checklist');
  await rf.getByRole('button').click();
  const rfErr = await rf.locator('p.text-red-700').count();
  await rf.locator('input[name=fullName]').fill('E2E Tài liệu');
  await rf.locator('input[name=email]').fill('e2e-resource@example.test');
  await rf.locator('input[name=companyName]').fill('Công ty Kiểm thử');
  await rf.locator('input[type=checkbox]').check();
  await page.waitForTimeout(1600);
  await rf.getByRole('button').click();
  const dl = page.getByTestId('resource-download-cost-control-checklist');
  await dl.waitFor();
  const href = await dl.getAttribute('href');
  const pdf = await page.request.get(BASE + href);
  const body = await pdf.body();
  record('growth', 'resource: link hidden until the form is sent; validation on empty form', before === 0 && rfErr >= 4, String(rfErr));
  record('growth', 'resource: after submit the PDF downloads (200, application/pdf)', pdf.status() === 200 && body.subarray(0, 4).toString() === '%PDF', `${href} ${pdf.status()}`);
  for (const k of ['cost-control-checklist', 'erp-readiness-checklist']) for (const l of ['vi', 'en']) {
    const r = await page.request.head(`${BASE}/resources/conbase-${k}-${l}.pdf`);
    if (r.status() !== 200) record('growth', `resource PDF ${k}-${l} exists`, false, String(r.status()));
  }

  // compare page + product tour
  await page.goto(BASE + '/vi/so-sanh/conbase-va-excel', { waitUntil: 'networkidle' });
  const rows = await page.locator('[data-testid=compare-table] tbody tr').count();
  for (const img of await page.locator('#product-tour img').all()) await img.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  const tourImgs = await page.locator('#product-tour img').evaluateAll(imgs => imgs.filter(i => i.complete && i.naturalWidth > 0 && i.getAttribute('src').startsWith('/images/product/')).length);
  const ld = await page.locator('script[type="application/ld+json"]').innerText();
  record('growth', 'compare page: comparison table, real-screenshot tour, FAQ JSON-LD', rows >= 9 && tourImgs >= 6 && ld.includes('FAQPage'), `${rows} rows, ${tourImgs} shots`);
  await page.goto(BASE + '/en/compare/conbase-vs-spreadsheets', { waitUntil: 'networkidle' });
  record('growth', 'compare page EN renders', (await page.locator('h1').innerText()).length > 10);

  // article CTA + per-article OG image
  await page.goto(BASE + '/vi/kien-thuc/chuan-hoa-du-toan-dinh-muc-don-gia', { waitUntil: 'networkidle' });
  const cta = page.getByTestId('article-cta');
  const ctaLinks = await cta.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  record('growth', 'article: contextual CTA links to its module, demo and quote', ctaLinks.length === 3 && ctaLinks[0].startsWith('/vi/giai-phap/') && ctaLinks.some(h => h.includes('/vi/dat-lich-demo')) && ctaLinks.some(h => h.includes('/vi/bang-gia/nhan-bao-gia')), ctaLinks.join(' '));
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  const ogRes = await page.request.get(BASE + og.replace(SITE, ''));
  const ogW = await page.locator('meta[property="og:image:width"]').getAttribute('content');
  record('growth', 'article: own 1200×630 OG image is served', /\/images\/og\/.+-vi\.jpg$/.test(og) && ogRes.status() === 200 && ogW === '1200', og);
  // knowledge centre: 12 cards at a time, "show more" reveals the next 12 and moves focus; every card link stays in the prerendered HTML
  const insightsHtml = await (await page.request.get(BASE + '/vi/kien-thuc')).text();
  const htmlLinks = (insightsHtml.match(/<li[^>]*><a[^>]+href="\/vi\/kien-thuc\//g) || []).length;
  await page.goto(BASE + '/vi/kien-thuc', { waitUntil: 'networkidle' });
  const cards = page.locator('#article-list > li');
  const totalCards = await cards.count();
  const visible0 = await page.locator('#article-list > li:not([hidden])').count();
  await page.getByTestId('article-more').click();
  const visible1 = await page.locator('#article-list > li:not([hidden])').count();
  const focusedHref = await page.evaluate(() => document.activeElement?.getAttribute('href'));
  const thirteenth = await cards.nth(12).locator('a').getAttribute('href');
  const countText = await page.getByTestId('article-count').innerText();
  record('growth', 'knowledge centre: 12 at a time, "show more" adds 12 and focuses the first new card, all links prerendered',
    totalCards > 24 && htmlLinks === totalCards && visible0 === 12 && visible1 === 24 && focusedHref === thirteenth && countText.includes(`24/${totalCards}`),
    `${totalCards} articles, html links ${htmlLinks}, visible ${visible0}→${visible1}, "${countText}"`);
  await page.locator('[aria-label="Chủ đề"] button').nth(1).click();
  const afterFilter = await page.locator('#article-list > li:not([hidden])').count();
  record('growth', 'knowledge centre: changing topic resets to the first 12', afterFilter <= 12 && afterFilter > 0, `${afterFilter} visible`);
  // work management module page: real screenshots (all load), honest roadmap badges, form module code
  await page.goto(BASE + '/vi/giai-phap/quan-ly-cong-viec', { waitUntil: 'networkidle' });
  for (const img of await page.locator('img[src*="/images/product/work/"]').all()) await img.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  const workImgs = await page.locator('img[src*="/images/product/work/"]').evaluateAll(imgs => imgs.filter(i => i.complete && i.naturalWidth > 0).length);
  const roadmapBadges = await page.getByText('Lộ trình phát triển').count();
  const consultHref = await page.locator('main a[href*="module="]').first().getAttribute('href');
  record('growth', 'work module page: 6 real screenshots load, roadmap items labelled, consult link carries WORK', workImgs >= 6 && roadmapBadges >= 2 && consultHref.endsWith('module=WORK'), `${workImgs} shots, ${roadmapBadges} badges, ${consultHref}`);
  await page.goto(BASE + '/vi/giai-phap/quan-ly-du-an', { waitUntil: 'networkidle' });
  const projText = await page.locator('main').innerText();
  record('growth', 'project page no longer says the internal Gantt is missing', !projText.includes('chưa có trình lập lịch Gantt') && projText.includes('Gantt công việc'));
  // security + architecture pages
  await page.goto(BASE + '/vi/nen-tang/bao-mat-he-thong', { waitUntil: 'networkidle' });
  const layers = await page.locator('[data-testid=security-layers] > li').count();
  const secLd = await page.locator('script[type="application/ld+json"]').innerText();
  const crumbs = await page.locator('nav[aria-label="Trang chủ"] li').allInnerTexts();
  record('growth', 'security page: 8 layers, FAQ JSON-LD, breadcrumb under platform', layers === 8 && secLd.includes('FAQPage') && crumbs.some(t => t.includes('Nền tảng')), `${layers} layers; ${crumbs.join(' > ')}`);
  // security layers: plain-language line visible, technical details collapsed by default
  const detailsOpen = await page.locator('[data-testid=security-tech-details]').evaluateAll(ds => ds.filter(d => d.open).length);
  const detailsCount = await page.locator('[data-testid=security-tech-details]').count();
  record('growth', 'security page: technical details collapsed for non-IT readers', detailsCount === 8 && detailsOpen === 0, `${detailsCount} details, ${detailsOpen} open`);
  await page.goto(BASE + '/en/platform/technology-architecture', { waitUntil: 'networkidle' });
  const blocks = await page.locator('[data-testid=arch-block]').count();
  const assure = await page.locator('[data-testid=arch-assurances] > li').count();
  const oldSlices = await page.locator('[data-testid=tech-slice]').count();
  record('growth', 'architecture page: simple 4-stage diagram + 6 assurances, no technical slices', blocks === 4 && assure === 6 && oldSlices === 0, `${blocks} blocks, ${assure} assurances`);
  // AI agents detail page
  await page.goto(BASE + '/vi/giai-phap/ai/ai-agent', { waitUntil: 'networkidle' });
  const agentCards = await page.locator('[data-testid=agent-card]').count();
  const provText = await page.locator('[data-testid=agents-providers]').innerText();
  const agentCrumbs = await page.locator('nav[aria-label="Trang chủ"] li').allInnerTexts();
  const agentLd = await page.locator('script[type="application/ld+json"]').innerText();
  record('growth', 'AI agents page: 13 agents, OpenAI/Anthropic/Gemini providers, breadcrumb under AI, FAQ JSON-LD',
    agentCards === 13 && ['OpenAI', 'Anthropic', 'Gemini'].every(x => provText.includes(x)) && agentCrumbs.length === 4 && agentLd.includes('FAQPage'), `${agentCards} agents; ${agentCrumbs.join(' > ')}`);
  const detailLinks = await page.locator('[data-testid=agent-detail-link]').count();
  await page.locator('[data-testid=agent-detail-link]').nth(7).click();
  await page.waitForURL('**/ai-agent/agent-hop-dong');
  const neverTxt = await page.locator('[data-testid=agent-never]').innerText();
  const relHref = await page.locator('[data-testid=agent-related]').getAttribute('href');
  const dCrumbs = await page.locator('nav[aria-label="Trang chủ"] li').allInnerTexts();
  record('growth', 'each AI agent has its own page: card link → detail with limits, related module, 5-level breadcrumb',
    detailLinks === 13 && neverTxt.includes('Không duyệt') && relHref === '/vi/giai-phap/quan-ly-hop-dong' && dCrumbs.length === 5, `${detailLinks} links; ${dCrumbs.join(' > ')}; ${relHref}`);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Giải pháp' }).click();
  const menuAgents = await page.locator('[data-testid=menu-agents] li a').count();
  await page.locator('[data-testid=menu-agents] li a', { hasText: 'Agent dòng tiền' }).click();
  await page.waitForURL('**/agent-dong-tien');
  const h1 = await page.locator('h1', { hasText: 'Agent dòng tiền' }).innerText({ timeout: 10000 }).catch(() => page.locator('h1').innerText());
  record('growth', 'Solutions menu lists the 13 AI agents and opens an agent page', menuAgents === 13 && h1.includes('Agent dòng tiền'), `${menuAgents} links; h1 ${h1}`);
  await page.goto(BASE + '/vi/giai-phap/ai', { waitUntil: 'networkidle' });
  const bannerHref = await page.locator('[data-testid=ai-agents-banner] a').getAttribute('href');
  record('growth', 'AI module page links to the agents page', bannerHref === '/vi/giai-phap/ai/ai-agent', bannerHref);
  // assets & equipment module
  await page.goto(BASE + '/vi/giai-phap/tai-san-thiet-bi', { waitUntil: 'networkidle' });
  for (const img of await page.locator('img[src*="/images/product/assets/"]').all()) await img.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  const assetImgs = await page.locator('img[src*="/images/product/assets/"]').evaluateAll(imgs => imgs.filter(i => i.complete && i.naturalWidth > 0).length);
  const assetHref = await page.locator('main a[href*="module="]').first().getAttribute('href');
  record('growth', 'assets module page: 4 real screenshots load, consult link carries ASSETS', assetImgs >= 4 && assetHref.endsWith('module=ASSETS'), `${assetImgs} shots, ${assetHref}`);
  // modules added for accounting, approvals, BIM, quality & safety and portals: real screenshots load, consult link carries the module code
  for (const [url, folder, code, min] of [['/vi/giai-phap/ke-toan', 'accounting', 'ACCOUNTING', 4], ['/vi/giai-phap/quy-trinh-phe-duyet', 'approvals', 'APPROVALS', 3],
    ['/en/solutions/bim', 'bim', 'BIM', 4], ['/vi/giai-phap/chat-luong-an-toan', 'quality-safety', 'QUALITY', 1], ['/en/solutions/client-supplier-portals', 'portals', 'PORTALS', 2],
    ['/vi/giai-phap/phat-trien-ben-vung-carbon', 'carbon', 'CARBON', 4], ['/vi/giai-phap/quan-ly-thau-phu', 'subcontracts', 'SUBCONTRACTS', 5],
    ['/en/solutions/document-drawing-management', 'documents', 'DOCUMENTS', 4]]) {
    await page.goto(BASE + url, { waitUntil: 'networkidle' });
    for (const img of await page.locator(`img[src*="/images/product/${folder}/"]`).all()) await img.scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    const n = await page.locator(`img[src*="/images/product/${folder}/"]`).evaluateAll(imgs => imgs.filter(i => i.complete && i.naturalWidth > 0).length);
    const href = await page.locator('main a[href*="module="]').first().getAttribute('href');
    record('growth', `${folder} module page: ${min}+ real screenshots load, consult link carries ${code}`, n >= min && href.endsWith('module=' + code), `${n} shots, ${href}`);
  }
  await page.goto(BASE + '/vi/giai-phap/mo-hinh-bim', { waitUntil: 'networkidle' });
  const bimNote = await page.locator('main').innerText();
  const carbonText = await (async () => { await page.goto(BASE + '/vi/giai-phap/phat-trien-ben-vung-carbon', { waitUntil: 'networkidle' }); return page.locator('main').innerText(); })();
  record('growth', 'carbon page states figures are internal, unverified and factors illustrative', carbonText.includes('chưa được kiểm toán') && carbonText.includes('không cung cấp sẵn hệ số'), 'disclaimer');
  await page.goto(BASE + '/vi/giai-phap/ai/ai-agent/agent-phat-thai-carbon', { waitUntil: 'networkidle' });
  const carbonAgentRel = await page.locator('[data-testid=agent-related]').first().getAttribute('href');
  record('growth', 'carbon agent page links to the carbon module', carbonAgentRel === '/vi/giai-phap/phat-trien-ben-vung-carbon', carbonAgentRel);
  const docText = await (async () => { await page.goto(BASE + '/vi/giai-phap/quan-ly-ho-so-ban-ve', { waitUntil: 'networkidle' }); return page.locator('main').innerText(); })();
  record('growth', 'documents page says there is no online drawing viewer yet and the drawings are samples', docText.includes('chưa có trình xem') && docText.includes('bản vẽ sơ đồ mẫu'), 'notes');
  const subText = await (async () => { await page.goto(BASE + '/vi/giai-phap/quan-ly-thau-phu', { waitUntil: 'networkidle' }); return page.locator('main').innerText(); })();
  record('growth', 'subcontract page marks violations / warranty claims as roadmap', /Ghi nhận vi phạm và yêu cầu bảo hành[\s\S]{0,40}Lộ trình/i.test(subText), 'roadmap badge');
  record('growth', 'BIM page credits the public IFC model licence', bimNote.includes('CC BY-SA 4.0') && bimNote.includes('Nordic Innovation'), 'licence note');
  await page.goto(BASE + '/vi/nen-tang', { waitUntil: 'networkidle' });
  const deep = await page.locator('[data-testid=platform-deep-links] a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  record('growth', 'platform page links to security and architecture pages', deep.includes('/vi/nen-tang/bao-mat-he-thong') && deep.includes('/vi/nen-tang/kien-truc-cong-nghe'), deep.join(' '));
  const lifeLinks = await page.locator('[data-testid=platform-lifecycle] a').count();
  const tabs = page.locator('[data-testid=platform-tour-tabs] [role=tab]');
  await tabs.first().focus(); await page.keyboard.press('ArrowRight');
  const sel = await tabs.nth(1).getAttribute('aria-selected');
  const panelImg = await page.locator('#tour-panel img').getAttribute('src');
  record('growth', 'platform page: lifecycle links modules, tour tabs switch with arrow keys and show a real screenshot', lifeLinks >= 10 && sel === 'true' && /\/images\/product\//.test(panelImg ?? ''), `${lifeLinks} links; tab2 selected=${sel}; ${panelImg}`);
  record('growth', 'platform page spotlights the diagram approval designer screenshot', (await page.locator('[data-testid=platform-spotlight] img').getAttribute('src'))?.includes('conbase-approval-steps') === true);
  await page.goto(BASE + '/vi/nganh-nghe', { waitUntil: 'networkidle' });
  const indCards = await page.locator('[data-testid=industry-cards] > li').count();
  const matrixRows = await page.locator('[data-testid=industry-matrix] tbody tr').count();
  record('growth', 'industries index: 7 segment cards + consultation card, module matrix with 7 rows', indCards === 8 && matrixRows === 7, `${indCards} cards; ${matrixRows} rows`);
  await page.goto(BASE + '/en/industries/infrastructure', { waitUntil: 'networkidle' });
  const probs = await page.locator('[data-testid=industry-problems] > li').count();
  const qs = await page.locator('[data-testid=industry-questions] > li').count();
  const gal = await page.locator('[data-testid=industry-gallery] img').count();
  record('growth', 'industry page: each challenge paired with an answer, management questions, 3 real screenshots', probs === 4 && qs === 4 && gal === 3, `${probs}/${qs}/${gal}`);
  record('growth', 'no page errors on the new features', errors.length === 0, errors.join(' | '));

  // admin: filters, priority, overdue, CSV
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const ap = await ctx.newPage();
    await ap.goto(BASE + '/admin');
    await ap.fill('#a-email', process.env.ADMIN_EMAIL);
    await ap.fill('#a-pass', process.env.ADMIN_PASSWORD);
    await ap.getByRole('button', { name: 'Đăng nhập' }).click();
    await ap.locator('select[aria-label="Loại yêu cầu"]').selectOption('CALLBACK');
    await ap.getByRole('button', { name: cbCode }).waitFor();
    const types = await ap.locator('tbody tr td:nth-child(3) span').allInnerTexts();
    record('growth', 'admin: type filter shows the callback lead only among callbacks', types.length > 0 && types.every(t => t.startsWith('Gọi lại')), types.slice(0, 3).join(', '));
    record('growth', 'admin: priority badge and overdue filter present', (await ap.locator('tbody tr').first().innerText()).includes('·') && (await ap.getByTestId('filter-overdue').count()) === 1);
    const [download] = await Promise.all([ap.waitForEvent('download'), ap.getByTestId('export-csv').click()]);
    const csv = fs.readFileSync(await download.path(), 'utf8');
    record('growth', 'admin: CSV export (ADMIN) downloads filtered leads with BOM + header', csv.charCodeAt(0) === 0xfeff && csv.includes(cbCode) && /Code/i.test(csv.split('\n')[0]), download.suggestedFilename());
  }
  await ctx.close();
});

// 4. Responsive: no horizontal overflow, mobile menu & CTA bar.
await run('responsive', async () => {
  const pagesToCheck = ['/vi', '/en/solutions/estimation', '/vi/nganh-nghe/tong-thau-xay-dung', '/vi/nganh-nghe', '/vi/nen-tang', '/en/platform', '/vi/dang-ky-tu-van', '/en/insights/construction-cost-control-wbs-cbs', '/vi/gioi-thieu', '/vi/bang-gia', '/en/pricing', '/vi/bang-gia/nhan-bao-gia', '/vi/so-sanh/conbase-va-excel', '/en/resources', '/vi/giai-phap/quan-ly-cong-viec', '/vi/nen-tang/bao-mat-he-thong', '/en/platform/technology-architecture', '/vi/giai-phap/ai/ai-agent', '/vi/giai-phap/tai-san-thiet-bi', '/vi/giai-phap/ai/ai-agent/agent-dau-thau', '/vi/giai-phap/ke-toan', '/vi/giai-phap/mo-hinh-bim'];
  for (const [w, h] of [[360, 780], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const over = [];
    for (const p of pagesToCheck) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' });
      const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (o > 0) over.push(`${p} +${o}px`);
    }
    await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(out, 'screens', `home-${w}.png`) });
    record('responsive', `${w}×${h}: no horizontal overflow on ${pagesToCheck.length} pages`, over.length === 0, over.join(', '));
    if (w < 1024) {
      await page.getByRole('button', { name: 'Mở menu' }).click();
      const visible = await page.locator('#mobile-menu').isVisible();
      await page.locator('#mobile-menu').getByRole('link', { name: 'Dự toán công trình' }).click();
      await page.waitForURL(BASE + '/vi/giai-phap/du-toan');
      const bar = await page.locator('div.fixed.bottom-0').getByRole('link', { name: 'Tư vấn' }).isVisible();
      record('responsive', `${w}px: mobile menu navigates, sticky mobile CTA visible`, visible && bar);
    }
    await ctx.close();
  }
});

// 5. Accessibility (axe-core, WCAG 2.1 A/AA).
await run('a11y', async () => {
  const a11yCtx = await browser.newContext();
  const page = await a11yCtx.newPage();
  for (const p of ['/vi', '/en', '/vi/giai-phap/quan-ly-chi-phi', '/en/industries/mep-contractors', '/vi/nen-tang', '/en/platform', '/vi/nganh-nghe', '/vi/nganh-nghe/tong-thau-xay-dung', '/vi/giai-phap/quy-trinh-phe-duyet', '/vi/dang-ky-tu-van', '/en/book-a-demo', '/vi/kien-thuc/chuan-hoa-du-toan-dinh-muc-don-gia', '/en/about', '/vi/chinh-sach-bao-mat', '/en/insights', '/vi/bang-gia', '/en/pricing', '/vi/bang-gia/nhan-bao-gia', '/vi/so-sanh/conbase-va-excel', '/en/compare/conbase-vs-spreadsheets', '/vi/tai-lieu', '/en/resources', '/vi/giai-phap/quan-ly-cong-viec', '/en/solutions/task-management', '/vi/nen-tang/bao-mat-he-thong', '/en/platform/security', '/vi/nen-tang/kien-truc-cong-nghe', '/vi/giai-phap/quan-ly-thau-phu', '/en/solutions/document-drawing-management', '/en/platform/technology-architecture', '/vi/giai-phap/ai/ai-agent', '/en/solutions/ai/ai-agents', '/vi/giai-phap/tai-san-thiet-bi', '/en/solutions/assets-equipment', '/vi/giai-phap/ai/ai-agent/agent-hop-dong', '/en/solutions/ai/ai-agents/cash-flow-agent', '/vi/giai-phap/ke-toan', '/en/solutions/approval-workflows', '/vi/giai-phap/mo-hinh-bim', '/vi/giai-phap/chat-luong-an-toan', '/en/solutions/client-supplier-portals', '/vi/giai-phap/phat-trien-ben-vung-carbon', '/en/solutions/sustainability-carbon']) {
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = r.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
    record('a11y', `${p}: no serious/critical WCAG violations`, serious.length === 0,
      r.violations.map(v => `${v.id}(${v.impact},${v.nodes.length})`).join(' '));
  }
  // keyboard: skip link + lightbox
  await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => document.activeElement?.getAttribute('href'));
  record('a11y', 'first Tab focuses the skip link', skip === '#main');
  await page.locator('#showcase-panel button').first().click();
  const dialog = await page.getByRole('dialog').isVisible();
  await page.keyboard.press('Escape');
  const closed = !(await page.getByRole('dialog').isVisible().catch(() => false));
  record('a11y', 'screenshot lightbox opens and closes with Escape', dialog && closed);
  await a11yCtx.close();
});

// 6. Performance (lab): LCP, CLS, transfer size on a throttled mobile profile.
await run('performance', async () => {
  for (const p of ['/vi', '/en/solutions/cost-management', '/vi/kien-thuc/erp-xay-dung-la-gi']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0;
    cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    const m = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0) }));
    record('performance', `${p} (Slow 4G-ish, 4× CPU): LCP ${m.lcp} ms, FCP ${m.fcp} ms, CLS ${m.cls}`, m.lcp < 4000 && m.cls < 0.1, `~${Math.round(bytes / 1024)} KB`);
    await ctx.close();
  }
});

// 7. Security & SEO plumbing of the build.
await run('security', async () => {
  const page = await browser.newPage();
  const r = await page.request.get(BASE + '/vi');
  const h = r.headers();
  record('security', 'static pages send CSP, X-Frame-Options, nosniff, Referrer-Policy', !!h['content-security-policy'] && h['x-frame-options'] === 'DENY' && h['x-content-type-options'] === 'nosniff' && !!h['referrer-policy']);
  // trailing-slash redirect never points off-site; a malformed URL gets 400 and the server keeps serving
  const locs = [];
  for (const u of ['/%2F%2Fevil.example/', '/%5Cevil.example/', '/vi/']) {
    const rr = await page.request.get(BASE + u, { maxRedirects: 0 });
    locs.push(rr.headers()['location'] || '');
  }
  // Location may be relative (nginx, vite preview) or absolute on this same origin (IIS URL Rewrite)
  const sameSite = l => { if (!l || /^[/\\]{2}/.test(l)) return false; const u = new URL(l, BASE); return u.origin === new URL(BASE).origin && !/^\/[/\\]/.test(u.pathname); };
  record('security', 'trailing-slash redirect stays on this site (no //host open redirect)', locs.every(sameSite) && new URL(locs[2], BASE).pathname === '/vi', locs.join(' '));
  const bad = await page.request.get(BASE + '/%E0%A4%A');
  const alive = await page.request.get(BASE + '/vi');
  record('security', 'malformed URL → 400, server stays up', bad.status() === 400 && alive.status() === 200, `${bad.status()} / ${alive.status()}`);
  const robots = await (await page.request.get(BASE + '/robots.txt')).text();
  record('seo', 'robots.txt disallows /admin and /api, links sitemap', robots.includes('Disallow: /admin') && robots.includes('Disallow: /api/') && robots.includes('Sitemap:'));
  record('seo', `sitemap.xml lists ${sitemapPaths.length} URLs with hreflang alternates`, sitemapPaths.length >= 60 && sitemap.includes('hreflang="x-default"'));
  const distFiles = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(js|html|css)$/.test(e.name) && distFiles.push(path.join(d, e.name)));
  walk(path.join(root, 'dist'));
  const leaks = distFiles.filter(f => /Password=|ConnectionString|User Id=|SmtpPassword|IpHashSalt|Conbase@Dev/i.test(fs.readFileSync(f, 'utf8')));
  record('security', `no secrets / connection strings in ${distFiles.length} built files`, leaks.length === 0, leaks.join(', '));
  const xss = await page.request.post(BASE + '/api/leads', { data: { type: 'CONSULTATION', fullName: '<script>alert(1)</script>', website: '', elapsedMs: 5000 } });
  record('security', 'API rejects incomplete payload (400)', xss.status() === 400);
  const form = await page.request.post(BASE + '/api/leads', { form: { fullName: 'x' } });
  record('security', 'API refuses form-encoded (CSRF-style) posts', form.status() >= 400, String(form.status()));
  const csrf = await page.request.patch(BASE + '/api/admin/leads/1', { data: { status: 'WON' } });
  record('security', 'admin mutation without session/CSRF header refused', csrf.status() === 401 || csrf.status() === 403, String(csrf.status()));
  await page.close();
});

await browser.close();
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ base: BASE, at: new Date().toISOString(), browser: 'Chromium (Playwright)', results }, null, 2));
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
