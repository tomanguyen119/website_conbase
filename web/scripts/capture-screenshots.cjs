/*
 * Captures the product screenshots used by the website from a RUNNING ConBase ERP (web + API) with DEMO data.
 * Nothing here is mocked: every image is the real ERP screen.
 *
 *   ERP_WEB=http://localhost:5173 ERP_TENANT=DEMO ERP_USER=admin ERP_PASS=... node scripts/capture-screenshots.cjs
 *
 * Requirements: Playwright (Chromium) and ImageMagick `convert` with WebP support.
 * Output: public/images/product/<module>/<name>.webp (1600 px wide) and <name>-800.webp (800 px wide).
 * BIM shots use model 10004 (public BIM4LCA office IFC, © 2024 Nordic Innovation, CC BY-SA 4.0) uploaded to project 57 and linked to its WBS;
 * carbon shots use the illustrative emission factors and activity data prepared for project 57 (factors DEMO_*, values for demo only);
 * subcontract and document shots use project 57: approved BOQ EB-D00056 split into packages GT-001…004, subcontract RFQs answered from
 * demo supplier portal accounts (one still sealed), contracts HDTP-57-01/03, payment claim 10003, schematic demo drawings (KT-101…, marked
 * "bản vẽ mẫu") with versions, published to the client portal, and approval request PDCDT-2026-00001 (asked for more info, resubmitted);
 * Portal shots sign in as external demo accounts (never the admin): ERP_PORTAL_USER / ERP_PORTAL_PASS = a supplier/subcontractor
 * portal account (demo partner 03, invited to subcontract RFQs 10002/10003 and supplier of PO 2) and ERP_CLIENT_USER / ERP_CLIENT_PASS =
 * an investor portal account of project 57. Without them those shots are skipped. The quotation form is filled in but never sent.
 * the VAT return shot needs one draft return (Sổ sách kế toán → Tờ khai thuế → Lập bản nháp).
 * Work-management shots need scripts/demo-data/seed-work-demo.mjs (+ backdate-work-demo.sql) on project 35; task 10008 is the task it
 * gives a checklist and comments (adjust the id to the one the seed prints).
 * Ids in the manifest (project 35, BOQ 155/156, …) are the DEMO database prepared by scripts/demo-data/seed-estimate-demo.mjs
 * on top of the ERP demo seed (database/demo/seed-demo-data.sql in the ERP repository). Adjust them for another demo database.
 */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const WEB = process.env.ERP_WEB || 'http://localhost:5173';
const TENANT = process.env.ERP_TENANT || 'DEMO';
const USER = process.env.ERP_USER || 'admin';
const PASS = process.env.ERP_PASS;
if (!PASS) { console.error('Set ERP_PASS (demo admin password).'); process.exit(1); }
const OUT = path.join(__dirname, '..', 'public', 'images', 'product');
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cb-shots-'));
const only = process.argv.slice(2);

/** [folder, file, route, options] */
const SHOTS = [
  ['dashboard', 'conbase-dashboard', '/'],
  ['dashboard', 'conbase-executive-360', '/intelligence'],
  ['dashboard', 'conbase-apps', '/apps'],
  ['bidding', 'conbase-opportunities', '/crm'],
  ['bidding', 'conbase-tender-packages', '/tenders'],
  ['bidding', 'conbase-tender-detail', '/tenders/70'],
  ['bidding', 'conbase-bid-results', '/tenders/results'],
  ['estimate', 'conbase-estimate', '/boqs/155/sheet'],
  ['estimate', 'conbase-estimate-dossier', '/estimate-files/4'],
  ['estimate', 'conbase-estimate-compare', '/boqs/155/compare/156'],
  ['estimate', 'conbase-norm-library', '/est-library/norm-sets/5'],
  ['estimate', 'conbase-price-library', '/est-library/price-sets/6'],
  ['estimate', 'conbase-estimate-boq', '/boqs/155'],
  ['estimate', 'conbase-unit-price-analysis', '/boqs/155/sheet', { action: 'analysis' }],
  ['project', 'conbase-project-management', '/projects'],
  ['project', 'conbase-project-overview', '/projects/35'],
  ['project', 'conbase-wbs-progress', '/projects/35?tab=progress'],
  ['project', 'conbase-project-360', '/projects/35?tab=intel'],
  ['construction', 'conbase-construction', '/projects/35?tab=field'],
  ['construction', 'conbase-site-diary', '/projects/35?tab=diary'],
  ['construction', 'conbase-quality', '/projects/35?tab=quality'],
  ['construction', 'conbase-subcontract-packages', '/work-packages'],
  ['construction', 'conbase-acceptance', '/acceptances'],
  ['construction', 'conbase-equipment', '/equipment'],
  ['procurement', 'conbase-procurement', '/purchase-requests'],
  ['procurement', 'conbase-rfq', '/rfqs'],
  ['procurement', 'conbase-purchase-order', '/purchase-orders/1'],
  ['procurement', 'conbase-purchase-plan', '/purchase-plans'],
  ['materials', 'conbase-materials', '/materials'],
  ['materials', 'conbase-warehouses', '/warehouses'],
  ['materials', 'conbase-stock-documents', '/stock-documents'],
  ['materials', 'conbase-stock-count', '/stock-counts'],
  ['contracts', 'conbase-contracts', '/contracts'],
  ['contracts', 'conbase-investor-contracts', '/contracts/revenue'],
  ['contracts', 'conbase-contract-detail', '/contracts/120'],
  ['cost-management', 'conbase-cost-control', '/projects/35?tab=finance'],
  ['cost-management', 'conbase-project-ledger', '/projects/35?tab=cost'],
  ['cost-management', 'conbase-profitability', '/projects/35?tab=profit'],
  ['cost-management', 'conbase-cost-codes', '/cost-codes'],
  ['finance', 'conbase-finance', '/payment-claims'],
  ['finance', 'conbase-payment-plan', '/payment-plans'],
  ['finance', 'conbase-payables', '/payables'],
  ['finance', 'conbase-cashflow', '/cashflow'],
  ['finance', 'conbase-project-cashflow', '/projects/35?tab=cashflow'],
  ['reports', 'conbase-reporting', '/studio'],
  ['reports', 'conbase-dashboards', '/dashboards'],
  ['reports', 'conbase-reports', '/reports'],
  ['reports', 'conbase-benchmark', '/benchmark'],
  ['reports', 'conbase-financial-statements', '/gl/statements'],
  // Report Studio dashboards built from the stock templates (Report Studio → "Tạo từ mẫu"); the ids are those of the demo database
  ['reports', 'conbase-dashboard-executive', '/studio/dashboards/26', { action: 'studio-dashboard', anchor: /^Số liệu tính lúc/ }],
  ['reports', 'conbase-dashboard-project-control', '/studio/dashboards/27', { action: 'studio-dashboard', anchor: /^Số liệu tính lúc/ }],
  ['reports', 'conbase-dashboard-cost-wbs', '/studio/dashboards/28', { action: 'studio-dashboard', anchor: /^Chi phí dự án$/ }],
  ['reports', 'conbase-dashboard-procurement', '/studio/dashboards/30', { action: 'studio-dashboard', anchor: /^Số liệu tính lúc/ }],
  ['ai', 'conbase-ai', '/ai/os'],
  ['ai', 'conbase-ai-assistant', '/ai'],
  ['work', 'conbase-work-gantt', '/work-management?view=gantt&project=35', { action: 'gantt-baseline' }],
  ['work', 'conbase-work-kanban', '/work-management?view=board&project=35'],
  ['work', 'conbase-work-list', '/work-management?view=list', { action: 'list-search' }],
  ['work', 'conbase-work-task', '/work-management?view=board&project=35&task=10008', { action: 'task-checklist' }],
  ['work', 'conbase-work-workflow', '/work-management?view=settings'],
  ['work', 'conbase-mobile-work', '/work-management?view=board&project=35', { mobile: true }],
  ['assets', 'conbase-assets', '/equipment'],
  ['assets', 'conbase-asset-detail', '/equipment/125'],
  ['assets', 'conbase-asset-count', '/asset-counts/2'],
  ['assets', 'conbase-depreciation', '/equipment-depreciation', { action: 'depreciation-preview' }],
  ['accounting', 'conbase-general-journal', '/gl/journal'],
  ['accounting', 'conbase-trial-balance', '/gl/reports'],
  ['accounting', 'conbase-vat-return', '/gl/tax-returns/1'],
  ['accounting', 'conbase-accounting-setup', '/gl/setup'],
  ['approvals', 'conbase-approval-inbox', '/approvals'],
  ['approvals', 'conbase-approval-workflows', '/admin/workflows', { action: 'workflow-list' }],
  // diagram designer (V094/V095) of the demo purchase-request workflow: condition on value, parallel QS + finance check, notify node
  ['approvals', 'conbase-approval-steps', '/admin/workflows/10026', { action: 'workflow-designer' }],
  ['approvals', 'conbase-mobile-approvals', '/approvals', { mobile: true }],
  ['bim', 'conbase-bim-4d-model', '/bim/models/10004', { action: 'bim-4d' }],
  ['bim', 'conbase-bim-model', '/bim/models/10004', { action: 'bim-view' }],
  ['bim', 'conbase-bim-schedule', '/bim/models/10004?tab=fourd'],
  ['bim', 'conbase-bim-links', '/bim/models/10004?tab=links'],
  ['quality-safety', 'conbase-safety', '/projects/35?tab=safety'],
  ['portals', 'conbase-client-portal', '/projects/57?tab=client-portal'],
  ['portals', 'conbase-supplier-registry', '/vendors'],
  ['carbon', 'conbase-carbon-project', '/projects/57?tab=carbon'],
  ['carbon', 'conbase-carbon-dashboard', '/sustainability', { action: 'scroll-chart' }],
  ['carbon', 'conbase-emission-factors', '/sustainability?tab=factors'],
  ['carbon', 'conbase-carbon-insights', '/sustainability?tab=insights'],
  ['carbon', 'conbase-carbon-targets', '/sustainability?tab=targets'],
  ['subcontracts', 'conbase-work-packages', '/work-packages?projectId=57'],
  ['subcontracts', 'conbase-subcontract-package', '/work-packages/10004'],
  ['subcontracts', 'conbase-subcontract-sealed-rfq', '/rfqs/10003', { action: 'tab-quotes' }],
  ['subcontracts', 'conbase-subcontract-comparison', '/rfqs/10002'],
  ['subcontracts', 'conbase-subcontract-contract', '/contracts/10002'],
  ['subcontracts', 'conbase-subcontract-claim', '/payment-claims/10003'],
  ['documents', 'conbase-project-documents', '/projects/57?tab=documents'],
  ['documents', 'conbase-document-versions', '/projects/57?tab=documents', { action: 'doc-versions' }],
  ['documents', 'conbase-client-publications', '/projects/57?tab=client-portal', { action: 'cpt-publications' }],
  ['documents', 'conbase-drawing-approval', '/projects/57?tab=client-portal', { action: 'cpt-approval' }],
  ['portals', 'conbase-portal-rfqs', '/portal', { as: 'portal' }],
  ['portals', 'conbase-portal-quotation', '/portal/rfqs/10003', { as: 'portal', action: 'portal-quote' }],
  ['portals', 'conbase-portal-order', '/portal/orders/2', { as: 'portal' }],
  ['portals', 'conbase-portal-profile', '/portal/profile', { as: 'portal' }],
  ['portals', 'conbase-investor-portal', '/client/projects/57/progress', { as: 'client' }],
  ['dashboard', 'conbase-mobile-dashboard', '/', { mobile: true }],
  ['construction', 'conbase-mobile-field', '/projects/35?tab=field', { mobile: true }],
];

async function login(page, user = USER, pass = PASS) {
  await page.goto(`${WEB}/login`);
  // Since ERP V083 each enterprise signs in on its own link (no enterprise-code field); older builds still ask for it.
  const tenant = page.getByLabel('Mã doanh nghiệp');
  if (await tenant.count()) await tenant.fill(TENANT);
  await page.getByLabel('Tên đăng nhập').fill(user);
  await page.getByLabel(/^Mật khẩu\*?$/).fill(pass);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  if (user === USER) await page.getByRole('heading', { name: 'Bảng điều khiển' }).waitFor({ timeout: 30000 });
  else await page.waitForURL(/\/(portal|client)/, { timeout: 30000 }); // external accounts land on their own portal
}

/** Pages signed in as the external demo accounts, opened on first use. */
const external = { portal: [process.env.ERP_PORTAL_USER, process.env.ERP_PORTAL_PASS], client: [process.env.ERP_CLIENT_USER, process.env.ERP_CLIENT_PASS] };
const externalPages = {};
async function externalPage(browser, kind) {
  if (!externalPages[kind]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'vi-VN' });
    const p = await ctx.newPage(); await login(p, ...external[kind]); externalPages[kind] = p;
  }
  return externalPages[kind];
}

async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1200);
  // hide toasts / the "skip to content" link so they never appear in marketing images
  await page.addStyleTag({ content: '[role=status][aria-live]{display:none!important}' }).catch(() => {});
}

async function runAction(page, action, opt = {}) {
  if (action === 'portal-quote') {
    // a subcontractor prices its sealed quotation; the form is only filled in – "Gửi báo giá" is never pressed
    const form = page.locator('table').last();
    const rows = form.locator('tbody tr');
    await rows.first().waitFor({ timeout: 20000 });
    const fill = async (row, values) => { const inputs = rows.nth(row).locator('input'); for (let i = 0; i < values.length; i++) await inputs.nth(i).fill(values[i]); };
    await fill(0, ['2150000', '10', 'Kính Việt Nhật, nhôm Xingfa', 'Việt Nam']);
    await fill(1, ['1250000', '10', 'Alcorest', 'Việt Nam']);
    await page.getByLabel('Hiệu lực báo giá đến').fill('2027-03-31');
    await page.getByLabel(/Thời gian giao/).fill('120');
    await page.getByLabel(/Bảo hành/).fill('24');
    await page.getByLabel('Điều kiện thanh toán').fill('Theo khối lượng nghiệm thu hằng tháng');
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    await page.locator('h1').first().evaluate(el => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -92); }); // title just below the sticky portal bar
    await page.waitForTimeout(800);
  }
  if (action === 'studio-dashboard') {
    // let every chart finish drawing, then scroll past the filter card to the charts
    await page.locator('svg.recharts-surface').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(2500);
    await page.getByText(opt.anchor).first().evaluate(el => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -76); });
    await page.waitForTimeout(1000);
  }
  if (action === 'gantt-baseline') {
    // compare with the saved plan version (scripts/demo-data/seed-work-demo.mjs saves "Kế hoạch được duyệt")
    await page.getByLabel('So sánh với phiên bản kế hoạch').selectOption({ index: 1 });
    await page.waitForTimeout(1500);
  }
  if (action === 'list-search') {
    await page.getByPlaceholder(/Tìm theo mã/).fill('CV-2026');
    await page.waitForTimeout(1500);
  }
  if (action === 'task-checklist') {
    await page.getByRole('dialog').getByRole('tab', { name: /Kiểm tra/ }).click();
    await page.waitForTimeout(800);
  }
  if (action === 'depreciation-preview') {
    // preview only – "Xem trước" writes nothing; the run itself is never clicked
    await page.getByRole('button', { name: 'Trích khấu hao' }).click();
    const dlg = page.getByRole('dialog');
    const period = dlg.getByLabel(/Kỳ kế toán/);
    await period.locator('option').nth(1).waitFor({ state: 'attached', timeout: 15000 }); // periods load after the dialog opens
    // pick a demo period that has already ended (the dialog refuses periods still running)
    const label = await period.locator('option').evaluateAll(os => (os.find(o => o.textContent.includes('CFP-D00017')) || os[1]).textContent);
    await period.selectOption({ label });
    await dlg.getByRole('button', { name: 'Xem trước' }).click();
    await page.waitForTimeout(1800);
  }
  if (action === 'workflow-list') {
    // bring the multi-step purchase-request diagram workflow to the top of the list
    await page.getByText(/^Phê duyệt đề nghị mua hàng/).first().evaluate(el => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -170); });
    await page.waitForTimeout(800);
  }
  if (action === 'workflow-designer') {
    // read-only look at the diagram: collapse the sidebar, fit the diagram, select one approval node to show its settings; nothing is saved
    await page.locator('.react-flow__node').first().waitFor({ timeout: 30000 });
    await page.getByRole('button', { name: 'Thu gọn thanh bên' }).click(); await page.waitForTimeout(800);
    await page.locator('.react-flow__controls-fitview').click(); await page.waitForTimeout(600);
    await page.locator('.react-flow__node').filter({ hasText: 'Ban lãnh đạo phê duyệt' }).click(); await page.waitForTimeout(1000);
  }
  if (action === 'bim-view' || action === 'bim-4d') {
    // the IFC model streams in after the page settles; colour by verified 4D progress, then bring the 3D viewer into view
    await page.locator('canvas').first().waitFor({ timeout: 60000 });
    if (action === 'bim-4d') await page.locator('select').filter({ has: page.locator('option[value=fourd]') }).selectOption('fourd');
    await page.waitForTimeout(12000);
    await page.getByRole('button', { name: 'Phóng to' }).click(); await page.waitForTimeout(500);
    if (action === 'bim-4d') await page.locator('canvas').first().evaluate(el => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(1500);
  }
  if (action === 'scroll-chart') {
    // monthly trend chart below the KPI cards
    await page.getByText('Xu hướng theo tháng').first().evaluate(el => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(800);
  }
  if (action === 'tab-quotes') {
    // sealed RFQ: who submitted and when – amounts stay hidden until the seal is opened
    await page.getByRole('tab', { name: /Báo giá/ }).click();
    await page.waitForTimeout(1000);
  }
  if (action === 'doc-versions') {
    await page.getByRole('table').getByText('KT-101 – Mặt bằng tầng 1').click();
    await page.getByRole('dialog').waitFor();
    await page.waitForTimeout(1000);
  }
  if (action === 'cpt-publications' || action === 'cpt-approval') {
    await page.getByRole('tab', { name: action === 'cpt-approval' ? /Phê duyệt/ : /Nội dung công bố/ }).click();
    await page.waitForTimeout(1200);
    if (action === 'cpt-approval') {
      await page.getByText('PDCDT-2026-00001').first().click();
      await page.getByRole('dialog').waitFor();
      await page.waitForTimeout(1000);
    }
  }
  if (action === 'analysis') {
    const grid = page.getByRole('grid');
    await grid.waitFor();
    // row 7 = line 5 (bê tông móng); column 2 = description
    await page.locator('[role=row][aria-rowindex="8"] [role=gridcell][aria-colindex="3"]').click();
    await page.getByRole('button', { name: 'Phân tích đơn giá' }).click();
    await page.getByRole('dialog').waitFor();
    await page.waitForTimeout(1500);
  }
}

function toWebp(png, dest, width) {
  execFileSync('convert', [png, '-resize', `${width}x`, '-strip', '-quality', '82', '-define', 'webp:method=6', dest]);
}

(async () => {
  const browser = await chromium.launch();
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'vi-VN' });
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'vi-VN' });
  const dp = await desk.newPage(); await login(dp);
  const mp = await mob.newPage(); await login(mp);
  const problems = [];
  for (const p of [dp, mp]) p.on('pageerror', e => problems.push(e.message));
  for (const [folder, name, route, opt = {}] of SHOTS) {
    if (only.length && !only.includes(name)) continue;
    if (opt.as && !external[opt.as][1]) { console.log(`– skipped ${name} (set ERP_${opt.as.toUpperCase()}_USER / _PASS)`); continue; }
    const page = opt.as ? await externalPage(browser, opt.as) : opt.mobile ? mp : dp;
    await page.goto(WEB + route);
    await settle(page);
    if (opt.action) await runAction(page, opt.action, opt);
    const png = path.join(TMP, `${name}.png`);
    await page.screenshot({ path: png });
    if (opt.action === 'workflow-designer') await page.getByRole('button', { name: 'Mở rộng thanh bên' }).click(); // later shots keep the full sidebar
    fs.mkdirSync(path.join(OUT, folder), { recursive: true });
    if (opt.mobile) toWebp(png, path.join(OUT, folder, `${name}.webp`), 780);
    else { toWebp(png, path.join(OUT, folder, `${name}.webp`), 1600); toWebp(png, path.join(OUT, folder, `${name}-800.webp`), 800); }
    console.log(`✔ ${folder}/${name}  ←  ${route}`);
  }
  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  if (problems.length) { console.error('Page errors:\n' + problems.join('\n')); process.exitCode = 1; }
})();
