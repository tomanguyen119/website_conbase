import { Check, ChevronRight, X } from 'lucide-react';
import type { FigureSpec } from './types';

/**
 * Draws a concept diagram at a fixed 880 px width (rendered to a 1760 px WebP).
 * Brand colours only: navy #0B3D91 / #082653, orange #FF8A00, light #F2F4F8, text #1E293B.
 */
export function Diagram({ spec, locale }: { spec: FigureSpec; locale: 'vi' | 'en' }) {
  return (
    <div data-figure={spec.id} className="w-[880px] bg-[#F5F7FB] p-10 font-sans text-ink" style={{ fontFeatureSettings: '"cv11"' }}>
      <div className="flex items-start justify-between gap-6">
        <h2 className="font-display text-[26px] font-extrabold leading-tight tracking-tight text-navy">{spec.title}</h2>
        <span className="mt-1 shrink-0 rounded-full bg-white px-3 py-1 text-[12px] font-bold tracking-wide text-brand ring-1 ring-brand-100">
          Con<span className="text-accent">Base</span>
        </span>
      </div>
      <div className="mt-2 h-1 w-16 rounded bg-accent" />
      <div className="mt-8">{body(spec, locale)}</div>
      {spec.note && <p className="mt-6 text-[13px] italic text-ink-soft">{spec.note}</p>}
    </div>
  );
}

function body(s: FigureSpec, locale: 'vi' | 'en') {
  switch (s.kind) {
    case 'flow': return <Flow steps={s.steps} highlight={s.highlight} />;
    case 'tree': return <Tree root={s.root} items={s.children} />;
    case 'matrix': return <Matrix corner={s.corner} columns={s.columns} rows={s.rows} />;
    case 'compare': return <Compare left={s.left} right={s.right} />;
    case 'bars': return <Bars unit={s.unit} items={s.items} locale={locale} />;
    case 'stack': return <Stack layers={s.layers} />;
  }
}

/** Labels written as "3. Something" keep their own number in the badge (no double numbering). */
const numbered = (label: string, fallback: number) => {
  const m = /^(\d+)[.)]\s+(.*)$/.exec(label);
  return m ? { n: m[1], text: m[2] } : { n: String(fallback), text: label };
};

const card = 'rounded-xl bg-white shadow-[0_1px_2px_rgba(8,38,83,0.08)] ring-1 ring-[#D6E2F5]';

function Flow({ steps, highlight }: { steps: { label: string; detail?: string }[]; highlight?: number }) {
  // ≤ 4 steps: one row. 5–6 steps: rows of 3 equal slots, numbered so the order stays obvious.
  const cols = steps.length <= 4 ? steps.length : 3;
  const rows: { label: string; detail?: string }[][] = [];
  for (let i = 0; i < steps.length; i += cols) rows.push(steps.slice(i, i + cols));
  return (
    <div className="space-y-5">
      {rows.map((row, r) => (
        <div key={r} className="flex items-stretch">
          {Array.from({ length: cols }, (_, i) => {
            const st = row[i];
            const idx = r * cols + i;
            const hot = highlight === idx;
            const lab = st ? numbered(st.label, idx + 1) : undefined;
            return (
              <div key={i} className="flex flex-1 basis-0 items-center">
                {st ? (
                  <div className={`flex h-full flex-1 flex-col ${card} p-4 ${hot ? '!bg-navy !ring-navy' : ''}`}>
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold ${hot ? 'bg-accent text-navy' : 'bg-brand-50 text-brand'}`}>{lab!.n}</span>
                    <span className={`mt-3 font-display text-[16px] font-bold leading-snug ${hot ? 'text-white' : 'text-ink'}`}>{lab!.text}</span>
                    {st.detail && <span className={`mt-1.5 text-[13px] leading-snug ${hot ? 'text-brand-100' : 'text-ink-muted'}`}>{st.detail}</span>}
                  </div>
                ) : <div className="flex-1" />}
                {i < cols - 1 && <ChevronRight className={`mx-1.5 h-6 w-6 shrink-0 ${row[i + 1] ? 'text-accent' : 'text-transparent'}`} strokeWidth={3} aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Tree({ root, items }: { root: string; items: { label: string; children?: string[] }[] }) {
  return (
    <div className="flex flex-col items-center">
      <div className="rounded-xl bg-navy px-6 py-3 font-display text-[17px] font-bold text-white">{root}</div>
      <div className="h-5 w-0.5 bg-[#ADC4EA]" />
      <div className="relative flex w-full gap-3">
        <div className="absolute top-0 h-0.5 bg-[#ADC4EA]" style={{ left: `${50 / items.length}%`, right: `${50 / items.length}%` }} />
        {items.map(c => (
          <div key={c.label} className="flex flex-1 flex-col items-center">
            <div className="h-5 w-0.5 bg-[#ADC4EA]" />
            <div className={`w-full ${card} border-t-4 border-accent px-3 py-3 text-center font-display text-[15px] font-bold leading-snug`}>{c.label}</div>
            {c.children && (
              <ul className="mt-2 w-full space-y-1.5">
                {c.children.map(g => <li key={g} className="rounded-lg bg-white px-3 py-1.5 text-center text-[13px] leading-snug text-brand-800 ring-1 ring-[#D6E2F5]">{g}</li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Matrix({ corner, columns, rows }: { corner?: string; columns: string[]; rows: { label: string; cells: string[] }[] }) {
  const mark = (v: string) => v === '✓' ? <Check className="mx-auto h-5 w-5 text-brand" strokeWidth={3} aria-label="✓" />
    : v === '—' || v === '-' ? <span className="text-ink-soft">—</span> : v;
  return (
    <div className={`overflow-hidden ${card}`}>
      <table className="w-full border-collapse text-[14px]">
        <thead>
          <tr className="bg-navy text-white">
            <th className="px-4 py-3 text-left font-display font-bold">{corner ?? ''}</th>
            {columns.map(c => <th key={c} className="px-3 py-3 text-center font-display font-bold leading-snug">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.label} className={i % 2 ? 'bg-[#F8FAFD]' : 'bg-white'}>
              <th className="border-t border-[#E2E8F0] px-4 py-3 text-left font-semibold leading-snug text-ink">{r.label}</th>
              {r.cells.map((v, j) => <td key={j} className="border-t border-[#E2E8F0] px-3 py-3 text-center leading-snug text-ink-muted">{mark(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Compare({ left, right }: { left: { title: string; items: string[] }; right: { title: string; items: string[] } }) {
  return (
    <div className="grid grid-cols-2 gap-5">
      {[{ s: left, good: false }, { s: right, good: true }].map(({ s, good }) => (
        <div key={s.title} className={`${card} overflow-hidden`}>
          <div className={`px-5 py-3 font-display text-[17px] font-bold ${good ? 'bg-navy text-white' : 'bg-[#E9EDF3] text-ink'}`}>{s.title}</div>
          <ul className="space-y-3 p-5">
            {s.items.map(it => (
              <li key={it} className="flex gap-3 text-[15px] leading-snug">
                {good
                  ? <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent"><Check className="h-3.5 w-3.5 text-navy" strokeWidth={3.5} aria-hidden="true" /></span>
                  : <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#CBD5E1]"><X className="h-3.5 w-3.5 text-white" strokeWidth={3.5} aria-hidden="true" /></span>}
                <span className={good ? 'text-ink' : 'text-ink-muted'}>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Bars({ unit, items, locale }: { unit: string; items: { label: string; value: number; tone?: string }[]; locale: 'vi' | 'en' }) {
  const max = Math.max(...items.map(i => i.value), 1);
  const fmt = new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US');
  const tone = (t?: string) => t === 'accent' ? 'bg-accent' : t === 'muted' ? 'bg-[#ADC4EA]' : 'bg-brand';
  return (
    <div className={`${card} space-y-4 p-6`}>
      {items.map(i => (
        <div key={i.label} className="grid grid-cols-[220px_1fr] items-center gap-4">
          <span className="text-right text-[14px] font-semibold leading-snug text-ink">{i.label}</span>
          <div className="flex items-center gap-3">
            <div className={`h-8 rounded-md ${tone(i.tone)}`} style={{ width: `${Math.max(2, (i.value / max) * 78)}%` }} />
            <span className="whitespace-nowrap text-[14px] font-bold text-navy">{fmt.format(i.value)} {unit}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Stack({ layers }: { layers: { label: string; detail?: string }[] }) {
  return (
    <div className="space-y-2.5">
      {layers.map((l, i) => { const lab = numbered(l.label, i + 1); return (
        <div key={l.label} className="mx-auto flex items-center gap-4 rounded-xl px-5 py-4"
          style={{ width: `${100 - (layers.length - 1 - i) * 6}%`, background: i === layers.length - 1 ? '#FFFFFF' : ['#082653', '#0B3D91', '#1A4FA6', '#2A5FB5'][i], boxShadow: '0 0 0 1px #D6E2F5' }}>
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-bold ${i === layers.length - 1 ? 'bg-brand-50 text-brand' : 'bg-accent text-navy'}`}>{lab.n}</span>
          <div>
            <div className={`font-display text-[16px] font-bold ${i === layers.length - 1 ? 'text-ink' : 'text-white'}`}>{lab.text}</div>
            {l.detail && <div className={`mt-0.5 text-[13px] leading-snug ${i === layers.length - 1 ? 'text-ink-muted' : 'text-brand-100'}`}>{l.detail}</div>}
          </div>
        </div>
      ); })}
    </div>
  );
}
