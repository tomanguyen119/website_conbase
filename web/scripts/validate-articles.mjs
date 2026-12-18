// Validates the knowledge-centre articles (src/content/articles/*.json) before a build.
// Fails the build on structural errors; prints warnings for SEO lengths.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/content/articles');
const shotIds = new Set([...fs.readFileSync(path.join(root, 'src/content/shots.ts'), 'utf8').matchAll(/(\w+): '[\w-]+\/conbase-[\w-]+'/g)].map(m => m[1]));
// every solution page is a valid article module (read from the routes, so a new module needs no change here)
const routesSrc = fs.readFileSync(path.join(root, 'src/i18n/routes.ts'), 'utf8');
const modules = new Set([...routesSrc.match(/solutionKeys = \[([^\]]+)\]/)[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]));
const categoriesOf = loc => {
  const src = fs.readFileSync(path.join(root, `src/content/${loc}/pages.ts`), 'utf8');
  return new Set([...src.match(/categories: \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]));
};
const cats = { vi: categoriesOf('vi'), en: categoriesOf('en') };
const words = s => s.split(/\s+/).filter(Boolean).length;
const figureSizes = JSON.parse(fs.readFileSync(path.join(root, 'src/content/article-figures.json'), 'utf8'));
// Keep in step with src/components/diagrams/types.ts (figureLimits).
const L = { title: 70, caption: 220, alt: 260, note: 90, label: 34, detail: 80, cell: 34,
  flow: [3, 6], tree: [2, 5], treeLeaves: 4, matrixCols: [2, 5], matrixRows: [2, 6], compare: [2, 5], bars: [2, 6], stack: [2, 5] };

/** Returns problems with one figure spec (empty = fine). */
function checkFigure(f) {
  const p = [];
  const str = (v, max, what) => { if (typeof v !== 'string' || !v.trim()) p.push(`${what} missing`); else if (v.length > max) p.push(`${what} longer than ${max} chars (${v.length}): "${v}"`); };
  const count = (arr, [min, max], what) => { if (!Array.isArray(arr) || arr.length < min || arr.length > max) p.push(`${what} must have ${min}–${max} entries`); };
  if (!/^[a-z0-9-]{1,30}$/.test(f?.id ?? '')) p.push('id must be lowercase letters/digits/dashes');
  str(f.title, L.title, 'title'); str(f.caption, L.caption, 'caption'); str(f.alt, L.alt, 'alt');
  if (f.note !== undefined) str(f.note, L.note, 'note');
  const step = (s, w) => { str(s?.label, L.label, `${w}.label`); if (s?.detail !== undefined) str(s.detail, L.detail, `${w}.detail`); };
  switch (f.kind) {
    case 'flow': count(f.steps, L.flow, 'steps'); f.steps?.forEach((s, i) => step(s, `steps[${i}]`));
      if (f.highlight !== undefined && !(Number.isInteger(f.highlight) && f.highlight >= 0 && f.highlight < (f.steps?.length ?? 0))) p.push('highlight out of range'); break;
    case 'stack': count(f.layers, L.stack, 'layers'); f.layers?.forEach((s, i) => step(s, `layers[${i}]`)); break;
    case 'tree': str(f.root, L.label, 'root'); count(f.children, L.tree, 'children');
      f.children?.forEach((c, i) => { str(c?.label, L.label, `children[${i}].label`); if (c?.children) { count(c.children, [1, L.treeLeaves], `children[${i}].children`); c.children.forEach((g, j) => str(g, L.label, `children[${i}].children[${j}]`)); } }); break;
    case 'matrix': count(f.columns, L.matrixCols, 'columns'); count(f.rows, L.matrixRows, 'rows');
      if (f.corner !== undefined) str(f.corner, L.cell, 'corner');
      f.columns?.forEach((c, i) => str(c, L.cell, `columns[${i}]`));
      f.rows?.forEach((r, i) => { str(r?.label, L.label, `rows[${i}].label`); if (!Array.isArray(r?.cells) || r.cells.length !== f.columns?.length) p.push(`rows[${i}].cells must match columns`); else r.cells.forEach((c, j) => str(c, L.cell, `rows[${i}].cells[${j}]`)); }); break;
    case 'compare': for (const side of ['left', 'right']) { str(f[side]?.title, L.label, `${side}.title`); count(f[side]?.items, L.compare, `${side}.items`); f[side]?.items?.forEach((it, i) => str(it, L.detail, `${side}.items[${i}]`)); } break;
    case 'bars': str(f.unit, 20, 'unit'); count(f.items, L.bars, 'items');
      f.items?.forEach((b, i) => { str(b?.label, L.label, `items[${i}].label`); if (typeof b?.value !== 'number' || !(b.value >= 0)) p.push(`items[${i}].value must be a number ≥ 0`); if (b?.tone && !['base', 'accent', 'muted'].includes(b.tone)) p.push(`items[${i}].tone invalid`); });
      if (!f.note) p.push('bars need a note (e.g. "Ví dụ giả định" / "Hypothetical example")'); break;
    default: p.push(`unknown kind "${f.kind}"`);
  }
  return p;
}
const forbidden = [
  [/https?:\/\/|www\./i, 'URL'], [/[\w.+-]+@[\w-]+\.[\w.]+/, 'email address'], [/(\+84|\b0)[\s.]?\d{2,3}[\s.]?\d{3}[\s.]?\d{3,4}\b/, 'phone number'],
  [/<[a-z][^>]*>/i, 'HTML tag'],
];

export function loadArticles() {
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => ({ file: f, data: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }));
}

export function validate() {
  const errors = [], warnings = [];
  const list = loadArticles();
  const keys = new Set(list.map(a => a.data.key));
  const slugs = { vi: new Map(), en: new Map() }, titles = { vi: new Map(), en: new Map() };
  for (const { file, data: a } of list) {
    const e = m => errors.push(`${file}: ${m}`), w = m => warnings.push(`${file}: ${m}`);
    if (`${a.key}.json` !== file) e('key does not match file name');
    if (!/^[a-z0-9-]+$/.test(a.key ?? '')) e('invalid key');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.published ?? '')) e('published must be YYYY-MM-DD');
    if (a.updated && !/^\d{4}-\d{2}-\d{2}$/.test(a.updated)) e('updated must be YYYY-MM-DD');
    if (!shotIds.has(a.cover)) e(`unknown cover "${a.cover}"`);
    if (!Array.isArray(a.modules) || !a.modules.length || a.modules.some(m => !modules.has(m))) e(`invalid modules ${JSON.stringify(a.modules)}`);
    if (!Array.isArray(a.related) || !a.related.length) e('related is empty');
    for (const r of a.related ?? []) { if (r === a.key) e('related contains itself'); else if (!keys.has(r)) e(`related "${r}" does not exist`); }
    for (const loc of ['vi', 'en']) {
      if (!process.env.SKIP_FIGURE_IMAGES && !fs.existsSync(path.join(root, `public/images/og/${a.key}-${loc}.jpg`))) e(`${loc}: no Open Graph image – run npm run articles:og`);
    }
    const ids = loc => (a[loc]?.body ?? []).filter(b => b.type === 'figure').map(b => b.figure?.id).join(',');
    if (ids('vi') !== ids('en')) e(`figures differ between vi (${ids('vi')}) and en (${ids('en')})`);
    if (new Set(ids('vi').split(',')).size !== ids('vi').split(',').length) e('duplicate figure id');
    for (const loc of ['vi', 'en']) {
      const l = a[loc];
      if (!l) { e(`missing ${loc}`); continue; }
      for (const f of ['slug', 'title', 'description', 'category', 'author']) if (typeof l[f] !== 'string' || !l[f].trim()) e(`${loc}.${f} missing`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.slug ?? '')) e(`${loc}.slug invalid`);
      if (slugs[loc].has(l.slug)) e(`${loc}.slug duplicates ${slugs[loc].get(l.slug)}`); else slugs[loc].set(l.slug, file);
      if (titles[loc].has(l.title)) e(`${loc}.title duplicates ${titles[loc].get(l.title)}`); else titles[loc].set(l.title, file);
      if (!cats[loc].has(l.category)) e(`${loc}.category "${l.category}" is not in pages.insights.categories`);
      if (!Number.isInteger(l.readingMinutes) || l.readingMinutes < 1) e(`${loc}.readingMinutes invalid`);
      if (!Array.isArray(l.body) || l.body.length < 5) e(`${loc}.body too short`);
      let n = 0, h2 = 0;
      for (const b of l.body ?? []) {
        if (['p', 'h2', 'h3', 'quote'].includes(b.type)) { if (typeof b.text !== 'string' || !b.text.trim()) e(`${loc}: ${b.type} without text`); n += words(b.text ?? ''); }
        else if (['ul', 'ol'].includes(b.type)) { if (!Array.isArray(b.items) || !b.items.length) e(`${loc}: ${b.type} without items`); n += words((b.items ?? []).join(' ')); }
        else if (b.type === 'figure') {
          for (const m of checkFigure(b.figure ?? {})) e(`${loc}: figure "${b.figure?.id}": ${m}`);
          const img = `/images/articles/${a.key}-${b.figure?.id}-${loc}.webp`;
          if (!process.env.SKIP_FIGURE_IMAGES && !figureSizes[img]) e(`${loc}: figure "${b.figure?.id}" has no rendered image – run npm run articles:figures`);
        }
        else e(`${loc}: unknown block type "${b.type}"`);
        if (b.type === 'h2') h2++;
      }
      for (const f of l.faq ?? []) if (!f.q?.trim() || !f.a?.trim()) e(`${loc}: empty FAQ entry`);
      const text = JSON.stringify(l);
      for (const [re, what] of forbidden) if (re.test(text)) e(`${loc}: contains ${what} (${text.match(re)[0]})`);
      if (h2 < 3) w(`${loc}: only ${h2} H2 headings`);
      if (n < 700) w(`${loc}: body is ${n} words`);
      if (l.title.length > 80) w(`${loc}.title is ${l.title.length} chars`);
      if (l.description.length < 110 || l.description.length > 175) w(`${loc}.description is ${l.description.length} chars`);
    }
  }
  return { count: list.length, errors, warnings };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { count, errors, warnings } = validate();
  for (const m of warnings) console.warn(`warn  ${m}`);
  for (const m of errors) console.error(`ERROR ${m}`);
  console.log(`${count} articles checked: ${errors.length} errors, ${warnings.length} warnings`);
  if (errors.length) process.exit(1);
}
