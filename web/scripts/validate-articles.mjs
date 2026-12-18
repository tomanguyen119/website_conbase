// Validates the knowledge-centre articles (src/content/articles/*.json) before a build.
// Fails the build on structural errors; prints warnings for SEO lengths.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/content/articles');
const shotIds = new Set([...fs.readFileSync(path.join(root, 'src/content/shots.ts'), 'utf8').matchAll(/(\w+): '[\w-]+\/conbase-[\w-]+'/g)].map(m => m[1]));
const modules = new Set(['bidding', 'estimation', 'project', 'construction', 'procurement', 'materials', 'contracts', 'cost', 'finance', 'reporting', 'ai']);
const categoriesOf = loc => {
  const src = fs.readFileSync(path.join(root, `src/content/${loc}/pages.ts`), 'utf8');
  return new Set([...src.match(/categories: \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]));
};
const cats = { vi: categoriesOf('vi'), en: categoriesOf('en') };
const words = s => s.split(/\s+/).filter(Boolean).length;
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
