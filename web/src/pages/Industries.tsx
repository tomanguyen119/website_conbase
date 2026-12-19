import { Link } from 'react-router-dom';
import { ArrowRight, Building, Building2, Cable, Check, ClipboardCheck, Factory, HardHat, Info, Landmark, MessageCircleQuestion, TriangleAlert, type LucideIcon } from 'lucide-react';
import { industryKeys, type IndustryKey, type PageDef, type SolutionKey } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
import { ShotFrame, useLightbox } from '../components/Shot';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { SolutionCard } from '../components/cards';
import { SolutionIcon } from '../components/icons';

/** One icon per type of business (lucide, same stroke style as the rest of the site). */
const industryIcons: Record<IndustryKey, LucideIcon> = {
  'general-contractor': Building2, contractor: HardHat, building: Building, industrial: Factory, infrastructure: Landmark, mep: Cable, consulting: ClipboardCheck,
};

export function IndustriesIndex({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pages.industriesIndex;
  // matrix columns: modules that are a key module for at least two segments, in solution order
  const counts = new Map<SolutionKey, number>();
  industryKeys.forEach(k => c.industries[k].modules.forEach(m => counts.set(m, (counts.get(m) ?? 0) + 1)));
  const columns = [...counts.keys()].filter(m => (counts.get(m) ?? 0) >= 2).sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}
        aside={
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-white/20 shadow-card ring-1 ring-navy" data-testid="industries-stats">
            {p.stats.map(s => (
              <div key={s.label} className="flex flex-col bg-navy p-5 sm:p-7">
                <dt className="order-2 mt-2 text-[14px] leading-snug text-white/75">{s.label}</dt>
                <dd className="order-1 font-display text-4xl font-extrabold tracking-tight text-accent sm:text-[44px]">{s.value}</dd>
              </div>
            ))}
          </dl>
        } />
      <Section tone="canvas" className="!pt-12">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="industry-cards">
          {industryKeys.map(k => {
            const d = c.industries[k];
            const Icon = industryIcons[k];
            return (
              <li key={k}><Link to={path(`industry:${k}`)} className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand/40">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand ring-1 ring-brand-100 transition group-hover:bg-navy group-hover:text-accent"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <span className="mt-4 font-display text-xl font-bold text-ink">{d.name}</span>
                <span className="mt-2 text-[15px] leading-relaxed text-ink-muted">{d.short}</span>
                <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-accent-700">{p.cardModules}</span>
                <span className="mt-2 flex flex-1 flex-wrap content-start gap-1.5">
                  {d.modules.slice(0, 4).map(m => <span key={m} className="inline-flex items-center gap-1 rounded-md bg-canvas px-2 py-1 text-[12.5px] font-medium text-ink ring-1 ring-slate-200"><SolutionIcon k={m} className="h-3.5 w-3.5" />{c.solutions[m].name}</span>)}
                </span>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand">{c.ui.cta.details}<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
              </Link></li>
            );
          })}
          <li className="flex flex-col rounded-2xl bg-navy p-6 text-white">
            <span className="font-display text-xl font-bold">{p.otherTitle}</span>
            <span className="mt-2 flex-1 text-[15px] leading-relaxed text-white/80">{p.otherText}</span>
            <span className="mt-5"><LinkButton to={path('consultation')} variant="accent" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton></span>
          </li>
        </ul>
      </Section>

      <Section labelledBy="h-matrix">
        <SectionHead eyebrow={p.matrixEyebrow} title={p.matrixTitle} lead={p.matrixLead} id="h-matrix" />
        <div className="relative overflow-x-auto rounded-2xl ring-1 ring-slate-200" data-testid="industry-matrix">
          <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
            <thead className="bg-canvas">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold text-ink">{p.matrixCorner}</th>
                {columns.map(m => <th key={m} scope="col" className="px-2 py-3 text-center font-semibold text-ink"><span className="flex flex-col items-center gap-1"><SolutionIcon k={m} className="h-5 w-5" />{c.solutions[m].name}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {industryKeys.map(k => (
                <tr key={k} className="border-t border-slate-200">
                  <th scope="row" className="px-4 py-3 font-semibold"><Link to={path(`industry:${k}`)} className="text-brand hover:underline">{c.industries[k].name}</Link></th>
                  {columns.map(m => (
                    <td key={m} className="px-2 py-3 text-center">
                      {c.industries[k].modules.includes(m)
                        ? <><Check className="mx-auto h-5 w-5 text-accent-700" aria-hidden="true" /><span className="sr-only">{p.matrixYes}</span></>
                        : <span className="text-slate-300" aria-hidden="true">–</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function Industry({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const key = page.param as IndustryKey;
  const d = c.industries[key];
  const u = c.ui.industry;
  const Icon = industryIcons[key];
  const lb = useLightbox([d.shot]);
  const glb = useLightbox(d.gallery);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={d.name} title={d.heroTitle} lead={d.heroLead}
        aside={<><ShotFrame id={d.shot} priority caption onOpen={() => lb.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{lb.node}</>}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('consultation')} variant="accent" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
          <LinkButton to={path('demo')} variant="outline" event="click_demo">{c.ui.cta.demo}</LinkButton>
        </div>
      </PageHero>

      <section className="bg-navy" aria-labelledby="h-context">
        <Container className="py-10">
          <h2 id="h-context" className="flex items-center gap-2.5 font-display text-lg font-bold text-white"><Icon className="h-5 w-5 text-accent" aria-hidden="true" />{u.context}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.context.map(x => <li key={x} className="rounded-xl bg-white/[0.06] p-4 text-[15px] leading-relaxed text-white/90 ring-1 ring-white/10">{x}</li>)}
          </ul>
        </Container>
      </section>

      <Section labelledBy="h-problems">
        <SectionHead eyebrow={u.problemsEyebrow} title={u.problemsTitle} id="h-problems" />
        <ul className="space-y-4" data-testid="industry-problems">
          {d.challenges.map((ch, i) => (
            <li key={ch.title} className="grid overflow-hidden rounded-2xl ring-1 ring-slate-200 md:grid-cols-2">
              <div className="bg-canvas p-6">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted"><TriangleAlert className="h-4 w-4 text-accent-700" aria-hidden="true" />{u.problem}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">{ch.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{ch.text}</p>
              </div>
              <div className="relative bg-white p-6 md:border-l md:border-slate-200">
                <span className="absolute -left-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white ring-4 ring-white md:flex" aria-hidden="true"><ArrowRight className="h-4 w-4" /></span>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand"><Check className="h-4 w-4" aria-hidden="true" />{u.answer}</p>
                <p className="mt-2 text-[15.5px] leading-relaxed text-ink">{d.answers[i]}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="canvas" labelledBy="h-questions">
        <SectionHead eyebrow={u.questionsEyebrow} title={u.questionsTitle} lead={u.questionsLead} id="h-questions" />
        <ul className="grid gap-4 sm:grid-cols-2" data-testid="industry-questions">
          {d.questions.map(q => (
            <li key={q} className="flex gap-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
              <MessageCircleQuestion className="mt-0.5 h-6 w-6 shrink-0 text-accent-700" aria-hidden="true" />
              <span className="font-display text-[16.5px] font-semibold leading-snug text-ink">{q}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-gallery">
        <SectionHead title={u.galleryTitle} lead={c.ui.solution.galleryNote} id="h-gallery" />
        <div className="grid gap-8 md:grid-cols-3" data-testid="industry-gallery">
          {d.gallery.map((id, i) => <ShotFrame key={id} id={id} caption onOpen={() => glb.openAt(i)} sizes="(min-width: 768px) 380px, 100vw" />)}
        </div>
        {glb.node}
      </Section>

      <Section tone="canvas" labelledBy="h-process">
        <SectionHead title={u.process} id="h-process" />
        <ol className="relative grid gap-4 md:grid-cols-5">
          <span className="absolute left-0 right-0 top-[38px] hidden h-0.5 bg-brand-100 md:block" aria-hidden="true" />
          {d.process.map((p, i) => (
            <li key={p.title} className="relative rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white ring-4 ring-white">{i + 1}</span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-accent-700">{u.step} {i + 1}</p>
              <h3 className="mt-1 font-semibold leading-snug text-ink">{p.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-benefits">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="h-benefits" className="font-display text-2xl font-bold text-ink sm:text-3xl">{u.benefits}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">{d.benefits.map(b => <li key={b.title} className="rounded-2xl border-l-4 border-accent bg-canvas p-5"><h3 className="font-display text-[17px] font-bold text-ink">{b.title}</h3><p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{b.text}</p></li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{u.capabilities}</h2>
            <ul className="mt-6 space-y-3">{d.solution.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-modules">
        <SectionHead title={u.modules} id="h-modules" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{d.modules.map(k => <li key={k}><SolutionCard k={k} /></li>)}</ul>
        <p className="mt-8 flex items-start gap-2 text-sm leading-relaxed text-ink-muted"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{u.note}</p>
      </Section>
      <CtaBand />
    </>
  );
}
