import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { industryKeys, type IndustryKey, type PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { LinkButton, Section, SectionHead } from '../components/ui';
import { ShotFrame, useLightbox } from '../components/Shot';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { SolutionCard } from '../components/cards';

export function IndustriesIndex({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pages.industriesIndex;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead} />
      <Section tone="canvas" className="!pt-12">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {industryKeys.map(k => (
            <li key={k}><Link to={path(`industry:${k}`)} className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 transition hover:ring-brand/40">
              <span className="font-display text-xl font-bold text-ink">{c.industries[k].name}</span>
              <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{c.industries[k].short}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">{c.ui.cta.details}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
            </Link></li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}

export function Industry({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const d = c.industries[page.param as IndustryKey];
  const u = c.ui.industry;
  const lb = useLightbox([d.shot]);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={d.name} title={d.heroTitle} lead={d.heroLead}
        aside={<><ShotFrame id={d.shot} priority caption onOpen={() => lb.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{lb.node}</>}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('consultation')} variant="accent" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
          <LinkButton to={path('demo')} variant="outline" event="click_demo">{c.ui.cta.demo}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-context">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-context" className="font-display text-2xl font-bold text-ink sm:text-3xl">{u.context}</h2>
            <ul className="mt-6 space-y-3">{d.context.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{u.challenges}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">{d.challenges.map(ch => <li key={ch.title} className="rounded-xl bg-canvas p-5"><h3 className="font-semibold text-ink">{ch.title}</h3><p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{ch.text}</p></li>)}</ul>
          </div>
        </div>
      </Section>

      <Section tone="navy" labelledBy="h-solution">
        <SectionHead title={u.solution} id="h-solution" light />
        <ul className="grid gap-4 md:grid-cols-2">{d.solution.map(x => <li key={x} className="flex gap-3 rounded-xl bg-white/[0.06] p-5 text-[15.5px] leading-relaxed text-white/90 ring-1 ring-white/10"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{x}</li>)}</ul>
      </Section>

      <Section labelledBy="h-process">
        <SectionHead title={u.process} id="h-process" />
        <ol className="grid gap-4 md:grid-cols-5">
          {d.process.map((p, i) => (
            <li key={p.title} className="rounded-2xl bg-canvas p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 font-semibold leading-snug text-ink">{p.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="canvas" labelledBy="h-benefits">
        <SectionHead title={u.benefits} id="h-benefits" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{d.benefits.map(b => <li key={b.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200"><h3 className="font-display text-[17px] font-bold text-ink">{b.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{b.text}</p></li>)}</ul>
      </Section>

      <Section labelledBy="h-modules">
        <SectionHead title={u.modules} id="h-modules" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{d.modules.map(k => <li key={k}><SolutionCard k={k} /></li>)}</ul>
      </Section>
      <CtaBand />
    </>
  );
}
