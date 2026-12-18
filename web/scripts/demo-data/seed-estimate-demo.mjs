/*
 * Prepares DEMO estimating data in a ConBase ERP *development / demo* database through the ERP's own public API
 * (no direct SQL), so the website screenshots show real screens with readable data.
 *   ERP_URL=http://localhost:5080 ERP_TENANT=DEMO ERP_USER=admin ERP_PASS=... node scripts/demo-data/seed-estimate-demo.mjs
 * Everything created is an ENTERPRISE (doanh nghiệp) norm book / price book marked "mẫu demo". No government norm codes or
 * official prices are reproduced; values are illustrative only. Never run against a production database.
 */
const ERP = process.env.ERP_URL || 'http://localhost:5080';
const TENANT = process.env.ERP_TENANT || 'DEMO';
const USER = process.env.ERP_USER || 'admin';
const PASS = process.env.ERP_PASS;
if (!PASS) { console.error('Set ERP_PASS (demo admin password).'); process.exit(1); }

async function api(token, method, url, body) {
  const r = await fetch(ERP + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) throw new Error(`${method} ${url} → ${r.status} ${JSON.stringify(j.error ?? j)}`);
  return j.data;
}

const tag = Date.now().toString().slice(-4);
const token = (await api(null, 'POST', '/api/auth/login', { tenantCode: TENANT, userName: USER, password: PASS })).accessToken;

// 1. Resources (demo enterprise codes)
const R = [
  ['VL.XM40', 'Xi măng PCB40', 'MATERIAL', 'kg', 1700], ['VL.CATV', 'Cát vàng', 'MATERIAL', 'm3', 420000], ['VL.DA12', 'Đá dăm 1x2', 'MATERIAL', 'm3', 380000],
  ['VL.NUOC', 'Nước thi công', 'MATERIAL', 'lít', 15], ['VL.THEP10', 'Thép tròn D ≤ 10 mm', 'MATERIAL', 'kg', 16800], ['VL.THEP18', 'Thép tròn D ≤ 18 mm', 'MATERIAL', 'kg', 16500],
  ['VL.GACH', 'Gạch đặc 6,5×10,5×22 cm', 'MATERIAL', 'viên', 1450], ['VL.GOVK', 'Gỗ ván khuôn', 'MATERIAL', 'm3', 4200000], ['VL.DINH', 'Đinh các loại', 'MATERIAL', 'kg', 22000],
  ['VL.DAYTHEP', 'Dây thép buộc', 'MATERIAL', 'kg', 24000],
  ['NC.35', 'Nhân công bậc 3,5/7', 'LABOR', 'công', 320000], ['NC.40', 'Nhân công bậc 4,0/7', 'LABOR', 'công', 345000],
  ['M.TRON250', 'Máy trộn bê tông 250 L', 'EQUIPMENT', 'ca', 380000], ['M.DAMDUI', 'Máy đầm dùi 1,5 kW', 'EQUIPMENT', 'ca', 260000],
  ['M.DAO08', 'Máy đào 0,8 m3', 'EQUIPMENT', 'ca', 3600000], ['M.CATUON', 'Máy cắt uốn cốt thép 5 kW', 'EQUIPMENT', 'ca', 290000],
  ['M.VANTHANG', 'Máy vận thăng 0,8 T', 'EQUIPMENT', 'ca', 520000],
];
const res = {};
for (const [code, name, type, uom] of R) {
  const c = `${code}.${tag}`;
  res[code] = await api(token, 'POST', '/api/est-library/resources', { resourceCode: c, resourceName: name, resourceType: type, uomText: uom });
}
console.log('✔ resources', Object.keys(res).length);

// 2. Enterprise norm book (demo)
const ns = await api(token, 'POST', '/api/est-library/norm-sets', { setCode: `DMDN-DEMO-${tag}`, setName: 'Định mức doanh nghiệp – mẫu demo', sourceType: 'ENTERPRISE', versionLabel: '2026.1' });
const N = [
  ['DN.01', 'Đào móng bằng máy đào 0,8 m3, đất cấp II', 'm3', 'Công tác đất', [['NC.35', 0.05], ['M.DAO08', 0.0035]]],
  ['DN.02', 'Bê tông lót móng, đá 1x2, mác 100', 'm3', 'Bê tông', [['VL.XM40', 230], ['VL.CATV', 0.5], ['VL.DA12', 0.9], ['VL.NUOC', 185], ['NC.35', 1.42], ['M.TRON250', 0.095], ['M.DAMDUI', 0.089]]],
  ['DN.03', 'Bê tông móng, đá 1x2, mác 250', 'm3', 'Bê tông', [['VL.XM40', 350], ['VL.CATV', 0.45], ['VL.DA12', 0.85], ['VL.NUOC', 185], ['NC.35', 1.64], ['M.TRON250', 0.095], ['M.DAMDUI', 0.089]]],
  ['DN.04', 'Ván khuôn gỗ móng', 'm2', 'Ván khuôn', [['VL.GOVK', 0.0079], ['VL.DINH', 0.12], ['NC.40', 0.297]]],
  ['DN.05', 'Cốt thép móng, D ≤ 10 mm', 'tấn', 'Cốt thép', [['VL.THEP10', 1005], ['VL.DAYTHEP', 21.42], ['NC.35', 11.32], ['M.CATUON', 0.4]]],
  ['DN.06', 'Cốt thép cột, D ≤ 18 mm', 'tấn', 'Cốt thép', [['VL.THEP18', 1020], ['VL.DAYTHEP', 14.28], ['NC.40', 9.1], ['M.CATUON', 0.32], ['M.VANTHANG', 0.25]]],
  ['DN.07', 'Bê tông cột, đá 1x2, mác 300', 'm3', 'Bê tông', [['VL.XM40', 405], ['VL.CATV', 0.44], ['VL.DA12', 0.84], ['VL.NUOC', 190], ['NC.40', 3.04], ['M.TRON250', 0.095], ['M.DAMDUI', 0.18], ['M.VANTHANG', 0.11]]],
  ['DN.08', 'Xây tường gạch đặc dày 220 mm, vữa mác 75', 'm3', 'Xây', [['VL.GACH', 550], ['VL.XM40', 75], ['VL.CATV', 0.32], ['VL.NUOC', 75], ['NC.35', 1.97], ['M.TRON250', 0.036]]],
  ['DN.09', 'Lấp đất móng, đầm chặt K = 0,90', 'm3', 'Công tác đất', [['NC.35', 0.56]]],
];
const typeOf = (k) => R.find(r => r[0] === k)[2];
for (const [code, name, uom, chapter, comps] of N) {
  await api(token, 'POST', `/api/est-library/norm-sets/${ns.id}/norms`, { normCode: `${code}.${tag}`, workName: name, uomText: uom, chapter,
    components: comps.map(([k, q]) => ({ resourceId: res[k].id, componentType: typeOf(k), consumption: q })) });
}
let nsNow = await api(token, 'GET', `/api/est-library/norm-sets/${ns.id}`);
await api(token, 'POST', `/api/est-library/norm-sets/${ns.id}/publish`, { rowVersion: nsNow.rowVersion, legalOverrideReason: null });
console.log('✔ norm book', ns.setCode);

// 3. Price book (market survey, demo)
const ps = await api(token, 'POST', '/api/est-library/price-sets', { setCode: `GIA-KS-DEMO-${tag}`, setName: 'Bảng giá khảo sát thị trường – mẫu demo', sourceType: 'MARKET_SURVEY', currencyCode: 'VND' });
await api(token, 'POST', `/api/est-library/price-sets/${ps.id}/prices/batch`, { upserts: R.map(r => ({ resourceId: res[r[0]].id, unitPrice: r[4] })), deletes: [] });
const psNow = await api(token, 'GET', `/api/est-library/price-sets/${ps.id}`);
await api(token, 'POST', `/api/est-library/price-sets/${ps.id}/publish`, { rowVersion: psNow.rowVersion, legalOverrideReason: null });
console.log('✔ price book', ps.setCode);

// 4. Estimate dossier on an active project
const types = await api(token, 'GET', '/api/estimate-files/types');
const type = types.find(t => t.isEnabled && t.fileType !== 'TENDER');
const projects = await api(token, 'GET', '/api/projects?pageSize=50&status=ACTIVE');
const project = projects.items.find(p => p.projectCode.startsWith('PP-')) ?? projects.items[0];
const file = await api(token, 'POST', '/api/estimate-files', { fileName: 'Nhà điều hành công trường – dự toán thi công (mẫu demo)', fileType: type.fileType, projectId: project.id, tenderPackageId: null, quantityDecimals: 3, workItemName: 'Nhà điều hành' });
const boq = file.versions[0].boqId;
await api(token, 'PUT', `/api/boqs/${boq}/price-sources`, { priceSetIds: [ps.id] });

const cat = await api(token, 'GET', '/api/materials/catalog');
const uom = (c) => cat.uoms.find(u => u.uomCode === c).id;
const rows = [
  { key: 's1', itemNo: 'A', itemType: 'SECTION', description: 'PHẦN MÓNG' },
  { key: 'w1', parentKey: 's1', itemNo: '1', norm: 'DN.01', description: 'Đào móng bằng máy đào 0,8 m3, đất cấp II', uom: 'M3', q: 185.4 },
  { key: 'w2', parentKey: 's1', itemNo: '2', norm: 'DN.02', description: 'Bê tông lót móng, đá 1x2, mác 100', uom: 'M3', q: 12.6 },
  { key: 'w3', parentKey: 's1', itemNo: '3', norm: 'DN.04', description: 'Ván khuôn gỗ móng', uom: 'M2', q: 96.5 },
  { key: 'w4', parentKey: 's1', itemNo: '4', norm: 'DN.05', description: 'Cốt thép móng, D ≤ 10 mm', uom: 'TAN', q: 3.85 },
  { key: 'w5', parentKey: 's1', itemNo: '5', norm: 'DN.03', description: 'Bê tông móng, đá 1x2, mác 250', uom: 'M3', q: 58.3 },
  { key: 'w6', parentKey: 's1', itemNo: '6', norm: 'DN.09', description: 'Lấp đất móng, đầm chặt K = 0,90', uom: 'M3', q: 102.7 },
  { key: 's2', itemNo: 'B', itemType: 'SECTION', description: 'PHẦN THÂN' },
  { key: 'w7', parentKey: 's2', itemNo: '7', norm: 'DN.06', description: 'Cốt thép cột, D ≤ 18 mm', uom: 'TAN', q: 2.64 },
  { key: 'w8', parentKey: 's2', itemNo: '8', norm: 'DN.07', description: 'Bê tông cột, đá 1x2, mác 300', uom: 'M3', q: 21.8 },
  { key: 'w9', parentKey: 's2', itemNo: '9', norm: 'DN.08', description: 'Xây tường gạch đặc dày 220 mm, vữa mác 75', uom: 'M3', q: 96.2 },
];
let sheet = await api(token, 'GET', `/api/boqs/${boq}/sheet`);
await api(token, 'POST', `/api/boqs/${boq}/items/batch`, { baseRevision: sheet.contentRevision, deletes: [], upserts: rows.map((r, i) => ({
  id: null, key: r.key, parentItemId: null, parentKey: r.parentKey ?? null, itemNo: r.itemNo, itemType: r.itemType ?? 'WORK', description: r.description,
  specification: null, uomId: r.uom ? uom(r.uom) : null, quantity: r.q ?? 0, unitPrice: 0, materialId: null, costCodeId: null, sortOrder: i + 1, wbsItemId: null,
  workCode: r.norm ? `${r.norm}.${tag}` : null, note: null })) });
sheet = await api(token, 'GET', `/api/boqs/${boq}/sheet`);

// 5. Unit price analysis of every work line from its norm (prices read from the price book by the server)
const norms = (await api(token, 'GET', `/api/est-library/norm-sets/${ns.id}/norms?pageSize=100`)).items;
for (const row of sheet.rows.filter(r => r.itemType === 'WORK')) {
  const norm = norms.find(n => n.normCode === row.workCode);
  const draft = await api(token, 'POST', `/api/boqs/${boq}/items/${row.id}/analysis/from-norm`, { normId: norm.id });
  const cur = await api(token, 'GET', `/api/boqs/${boq}/sheet`);
  await api(token, 'PUT', `/api/boqs/${boq}/items/${row.id}/analysis`, { baseRevision: cur.contentRevision, normId: norm.id, coefMaterial: 1, coefLabor: 1, coefEquipment: 1,
    components: draft.components.map(c => ({ resourceId: c.resourceId, componentType: c.componentType, consumption: c.consumption, priceMode: 'PRICESET', normConsumption: c.normConsumption })) });
}
sheet = await api(token, 'GET', `/api/boqs/${boq}/sheet`);
console.log('✔ estimate sheet', boq, 'total', sheet.totalAmount);

// 6. Variant B (copy) with a revised quantity, for the comparison screen
const withB = await api(token, 'POST', `/api/estimate-files/${file.id}/variants`, { variantCode: 'B', variantName: 'Phương án B – móng mở rộng', copyFromBoqId: boq });
const boqB = withB.versions.find(v => v.boqId !== boq)?.boqId;
console.log(JSON.stringify({ projectId: project.id, fileId: file.id, boqA: boq, boqB, normSetId: ns.id, priceSetId: ps.id }));
