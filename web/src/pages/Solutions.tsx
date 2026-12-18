import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Check, Info } from 'lucide-react';
import { solutionKeys, type PageDef, type SolutionKey } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import type { FeatureStatus } from '../content/types';
import { LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { Gallery, ShotFrame, useLightbox } from '../components/Shot';
import { SolutionIcon } from '../components/icons';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';

export function SolutionCard({ k }: { k: SolutionKey }) {
  const { c, path } = useLocale();
  const s = c.solutions[k];
  return (
    <Link to={path(`solution:${k}`)} className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand/40">
      <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 ring-1 ring-brand-100 transition group-hover:bg-white group-hover:ring-accent"><SolutionIcon k={k} className="h-9 w-9" /></span>
      <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-accent-700">{s.product}</span>
      <span className="mt-1 font-display text-xl font-bold text-ink">{s.name}</span>
      <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{s.short}</span>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">{c.ui.cta.details}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
    </Link>
  );
}

export function SolutionsIndex({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const p = c.pages.solutionsIndex;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead} />
      <Section tone="canvas" className="!pt-12">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{solutionKeys.map(k => <li key={k}><SolutionCard k={k} /></li>)}</ul>
      </Section>
      <CtaBand />
    </>
  );
}

export function Solution({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const s = c.solutions[page.param as SolutionKey];
  const u = c.ui.solution;
  const hero = useLightbox([s.shots[0]]);
  const item = (it: string | { text: string; status: FeatureStatus }) => (typeof it === 'string' ? { text: it, status: undefined } : it);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={s.product} title={s.heroTitle} lead={s.heroLead}
        aside={<><ShotFrame id={s.shots[0]} priority onOpen={() => hero.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{hero.node}</>}>
        <ul className="mt-6 space-y-2.5">
          {s.highlights.map(hl => <li key={hl} className="flex gap-2.5 text-[15.5px] text-ink"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{hl}</li>)}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('consultation')}?module=${s.key.toUpperCase()}`} variant="accent" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
          <LinkButton to={`${path('demo')}?module=${s.key.toUpperCase()}`} variant="outline" event="click_demo">{c.ui.cta.demo}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-features">
        <SectionHead eyebrow={s.name} title={u.features} id="h-features" />
        <div className="grid gap-6 lg:grid-cols-2">
          {s.groups.map(g => (
            <div key={g.title} className="rounded-2xl border border-slate-200 p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-ink">{g.title}</h3>
                {g.status && <StatusBadge status={g.status} />}
              </div>
              <ul className="mt-4 space-y-2.5">
                {g.items.map(raw => { const it = item(raw); return (
                  <li key={it.text} className="flex gap-2.5 text-[15px] leading-relaxed text-ink">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    <span>{it.text}{it.status && <> <StatusBadge status={it.status} /></>}</span>
                  </li>
                ); })}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft"><Info className="h-4 w-4" aria-hidden="true" />{c.ui.statusLegend}</p>
      </Section>

      {s.key === 'ai' && (
        <section className="bg-navy" data-testid="ai-agents-banner">
          <div className="mx-auto flex w-full max-w-site flex-col gap-5 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10"><Bot className="h-7 w-7 text-accent" aria-hidden="true" /></span>
              <div><h2 className="font-display text-xl font-bold text-white">{c.agents.banner.title}</h2><p className="mt-1 max-w-3xl text-[15px] leading-relaxed text-white/80">{c.agents.banner.text}</p></div>
            </div>
            <LinkButton to={path('ai-agents')} variant="accent" arrow>{c.agents.banner.cta}</LinkButton>
          </div>
        </section>
      )}

      <Section tone="canvas" labelledBy="h-benefits">
        <SectionHead title={u.benefits} id="h-benefits" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.benefits.map(b => <li key={b.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200"><h3 className="font-display text-[17px] font-bold text-ink">{b.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{b.text}</p></li>)}
        </ul>
      </Section>

      <Section labelledBy="h-flow">
        <SectionHead eyebrow={u.flow} title={s.flowTitle} id="h-flow" />
        <ol className="grid gap-4 md:grid-cols-5">
          {s.flow.map((f, i) => (
            <li key={f} className="relative rounded-2xl bg-canvas p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <p className="mt-3 text-[15px] font-medium leading-snug text-ink">{f}</p>
            </li>
          ))}
        </ol>
      </Section>

      {s.shots.length > 1 && (
        <Section tone="canvas" labelledBy="h-gallery">
          <SectionHead title={u.gallery} lead={u.galleryNote} id="h-gallery" />
          <Gallery ids={s.shots.slice(1)} />
        </Section>
      )}

      {(s.notes?.length || s.faq?.length) ? (
        <Section labelledBy="h-scope">
          <div className="grid gap-12 lg:grid-cols-2">
            {s.notes?.length ? (
              <div>
                <h2 id="h-scope" className="font-display text-2xl font-bold text-ink">{u.scope}</h2>
                <ul className="mt-5 space-y-3">{s.notes.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />{n}</li>)}</ul>
              </div>
            ) : null}
            {s.faq?.length ? (
              <div>
                <h2 id={s.notes?.length ? undefined : 'h-scope'} className="font-display text-2xl font-bold text-ink">{u.faq}</h2>
                <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
                  {s.faq.map(f => (
                    <details key={f.q} className="group p-5">
                      <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">{f.q}</summary>
                      <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </Section>
      ) : null}

      <Section tone="canvas" labelledBy="h-related">
        <SectionHead title={u.related} id="h-related" />
        <ul className="grid gap-6 md:grid-cols-3">{s.related.map(k => <li key={k}><SolutionCard k={k} /></li>)}</ul>
      </Section>
      <CtaBand />
    </>
  );
}
