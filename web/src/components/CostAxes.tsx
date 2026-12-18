import { Layers, ListTree, TrendingUp } from 'lucide-react';
import { useLocale } from '../i18n/context';

/** Infographic of ConBase's 3-axis cost model (WBS × CBS × control stage). Pure HTML/CSS, no image. */
export function CostAxes({ light = false }: { light?: boolean }) {
  const { c } = useLocale();
  const a = c.pages.costAxes;
  const axes = [{ ...a.axis1, Icon: ListTree }, { ...a.axis2, Icon: Layers }, { ...a.axis3, Icon: TrendingUp }];
  return (
    <div>
      <div className="grid gap-5 md:grid-cols-3">
        {axes.map(({ label, title, items, Icon }, i) => (
          <div key={label} className={`relative rounded-2xl p-6 ${light ? 'bg-white/[0.06] ring-1 ring-white/10' : 'bg-white shadow-card ring-1 ring-slate-200'}`}>
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${i === 2 ? 'bg-accent text-navy' : 'bg-brand text-white'}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${light ? 'text-accent' : 'text-accent-700'}`}>{label}</p>
                <h3 className={`font-display text-lg font-bold ${light ? 'text-white' : 'text-ink'}`}>{title}</h3>
              </div>
            </div>
            <ol className="mt-5 space-y-2">
              {items.map((it, j) => (
                <li key={it} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[14.5px] ${light ? 'bg-white/[0.06] text-white/90' : 'bg-canvas text-ink'}`} style={i === 0 ? { marginLeft: `${j * 10}px` } : undefined}>
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${i === 2 ? 'bg-accent' : 'bg-brand-200'}`} aria-hidden="true" />{it}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className={`mt-6 text-center text-[15px] ${light ? 'text-white/70' : 'text-ink-muted'}`}>{a.caption}</p>
    </div>
  );
}
