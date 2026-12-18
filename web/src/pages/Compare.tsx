import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, CircleCheck, Info } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import type { ShotId } from '../content/shots';
import { PageHero } from '../components/PageHero';
import { Gallery } from '../components/Shot';
import { LinkButton, Section, SectionHead } from '../components/ui';
import { CtaBand } from '../components/CtaBand';

/** Real screenshots only (see content/shots.ts) – the "product tour" in place of a video. */
const tourShots: ShotId[] = ['dashboard', 'estimate', 'costControl', 'purchaseRequests', 'wbsProgress', 'cashflow'];

export function Compare({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.compare;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={`${path('demo')}?source=compare`} variant="accent" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('pricing')} variant="outline" size="lg">{c.ui.nav.pricing}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-cmp-table">
        <SectionHead title={p.tableTitle} id="h-cmp-table" />
        <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200">
          <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]" data-testid="compare-table">
            <caption className="sr-only">{p.tableTitle}</caption>
            <thead>
              <tr className="bg-navy text-white">
                <th scope="col" className="w-[18%] px-4 py-3.5 font-semibold">{p.colTopic}</th>
                <th scope="col" className="w-[41%] px-4 py-3.5 font-semibold">{p.colSheets}</th>
                <th scope="col" className="w-[41%] bg-brand px-4 py-3.5 font-semibold">{p.colConbase}</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r, i) => (
                <tr key={r.topic} className={i % 2 ? 'bg-canvas' : 'bg-white'}>
                  <th scope="row" className="px-4 py-3 align-top font-semibold text-ink">{r.topic}</th>
                  <td className="px-4 py-3 align-top text-ink-muted">{r.sheets}</td>
                  <td className="bg-brand-50/50 px-4 py-3 align-top text-ink">{r.conbase}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-cmp-hidden">
        <SectionHead title={p.hiddenTitle} id="h-cmp-hidden" />
        <ul className="grid gap-5 sm:grid-cols-2">
          {p.hidden.map(h => (
            <li key={h.title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <h3 className="flex items-center gap-2 font-display text-[17px] font-bold text-ink"><AlertTriangle className="h-5 w-5 text-accent-700" aria-hidden="true" />{h.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{h.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-cmp-signs">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-cmp-signs" className="font-display text-2xl font-bold text-ink">{p.signsTitle}</h2>
            <ol className="mt-5 space-y-3">
              {p.signs.map((s, i) => (
                <li key={s} className="flex gap-3 text-[15.5px] leading-relaxed text-ink">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-[13px] font-bold text-white" aria-hidden="true">{i + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{p.stillFineTitle}</h2>
            <ul className="mt-5 space-y-3">
              {p.stillFine.map(s => <li key={s} className="flex gap-2.5 rounded-xl bg-emerald-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-emerald-200"><CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />{s}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-cmp-migration">
        <SectionHead title={p.migrationTitle} id="h-cmp-migration" />
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {p.migration.map((m, i) => (
            <li key={m.title} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand font-display text-[16px] font-bold text-white" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-4 font-display text-[16.5px] font-bold leading-snug text-ink">{m.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{m.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-tour" id="product-tour">
        <SectionHead eyebrow={c.ui.tour.eyebrow} title={c.ui.tour.title} lead={c.ui.tour.lead} id="h-tour" />
        <Gallery ids={tourShots} />
      </Section>

      <Section tone="canvas" labelledBy="h-cmp-limits">
        <SectionHead title={p.limitsTitle} id="h-cmp-limits" />
        <ul className="grid gap-4 md:grid-cols-2">
          {p.limits.map(l => <li key={l} className="flex gap-2.5 rounded-xl bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />{l}</li>)}
        </ul>
      </Section>

      <Section labelledBy="h-cmp-faq">
        <SectionHead title={p.faqTitle} id="h-cmp-faq" />
        <dl className="grid gap-4 lg:grid-cols-2">
          {p.faq.map(f => (
            <div key={f.q} className="rounded-2xl bg-canvas p-6 ring-1 ring-slate-200">
              <dt className="font-display text-[17px] font-bold text-ink">{f.q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
          <Link to={path('resources')} className="inline-flex items-center gap-1.5 text-brand hover:underline"><Check className="h-4 w-4" aria-hidden="true" />{c.ui.resourcesNav}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </p>
      </Section>

      <CtaBand title={p.ctaTitle} text={p.ctaText} />
    </>
  );
}
