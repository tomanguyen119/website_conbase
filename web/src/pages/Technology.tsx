import { ArrowDown, ArrowLeftRight, ArrowRight, Bot, Building2, Check, ChevronDown, Database, DatabaseBackup, Eye, Fingerprint, FlaskConical, Info, KeyRound, Layers, ListChecks, Lock, LockKeyhole, MonitorSmartphone, Radar, ScrollText, ServerCog, ShieldCheck, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { LinkButton, Section, SectionHead } from '../components/ui';
import type { ArchIcon, Faq, LayerIcon } from '../content/vi/tech';

const layerIcons: Record<LayerIcon, LucideIcon> = {
  identity: Fingerprint, access: Lock, workflow: ListChecks, data: ShieldCheck, app: Layers, monitor: Radar, ai: Bot, ops: ServerCog,
};

function FaqList({ title, faq, id }: { title: string; faq: Faq[]; id: string }) {
  return (
    <div>
      <h2 id={id} className="font-display text-2xl font-bold text-ink">{title}</h2>
      <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
        {faq.map(f => (
          <details key={f.q} className="group p-5">
            <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">{f.q}</summary>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function Security({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const s = c.security;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={s.eyebrow} title={s.title} lead={s.lead}
        aside={
          <ol className="space-y-2" aria-label={s.layersTitle} data-testid="security-layers-summary">
            {s.layers.map((l, i) => {
              const Icon = layerIcons[l.icon];
              return (
                <li key={l.title} style={{ marginInline: `${(s.layers.length - 1 - i) * 0.6}rem` }}>
                  <a href={`#layer-${i + 1}`} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card ring-1 ring-slate-200 transition hover:ring-brand-200">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50"><Icon className="h-5 w-5 text-brand" aria-hidden="true" /></span>
                    <span className="text-[15px] font-semibold text-ink">{l.title}</span>
                    <span className="ml-auto text-xs font-semibold text-ink-soft">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        }>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={`${path('consultation')}?source=security`} variant="accent" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
          <LinkButton to={path('architecture')} variant="outline">{s.architectureLink}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-sec-principles">
        <SectionHead title={s.principlesTitle} id="h-sec-principles" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.principles.map(p => <li key={p.title} className="rounded-2xl border border-slate-200 p-6"><h3 className="font-display text-[17px] font-bold text-ink">{p.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{p.text}</p></li>)}
        </ul>
      </Section>

      <Section tone="canvas" labelledBy="h-sec-layers">
        <SectionHead eyebrow={s.layersEyebrow} title={s.layersTitle} lead={s.layersLead} id="h-sec-layers" />
        <ol className="grid gap-6 lg:grid-cols-2" data-testid="security-layers">
          {s.layers.map((l, i) => {
            const Icon = layerIcons[l.icon];
            return (
              <li key={l.title} id={`layer-${i + 1}`} className="scroll-mt-24 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-accent-700">{String(i + 1).padStart(2, '0')}</p>
                    <h3 className="font-display text-lg font-bold text-ink">{l.title}</h3>
                    <p className="mt-1 text-[15px] text-ink-muted">{l.summary}</p>
                  </div>
                </div>
                <p className="mt-4 flex gap-2.5 rounded-xl bg-brand-50 p-4 text-[15.5px] font-medium leading-relaxed text-ink"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{l.plain}</p>
                <details className="group mt-4" data-testid="security-tech-details">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-brand marker:hidden"><span className="inline-flex items-center gap-1.5"><ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />{s.techDetails}</span></summary>
                  <ul className="mt-3 space-y-2.5">
                    {l.items.map(it => <li key={it} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink-muted"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{it}</li>)}
                  </ul>
                </details>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section tone="navy" labelledBy="h-sec-verify">
        <SectionHead title={s.verifyTitle} lead={s.verifyLead} id="h-sec-verify" light />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.verifyStats.map(x => <li key={x.label} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/15"><p className="font-display text-4xl font-bold text-accent">{x.value}</p><p className="mt-2 text-[15px] leading-relaxed text-white/80">{x.label}</p></li>)}
        </ul>
        <ul className="mt-10 grid gap-3 lg:grid-cols-2">
          {s.verifyItems.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] leading-relaxed text-white/85"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{x}</li>)}
        </ul>
        <p className="mt-8 flex gap-2 text-sm leading-relaxed text-white/70"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{s.verifyNote}</p>
      </Section>

      <Section labelledBy="h-sec-open">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-sec-open" className="font-display text-2xl font-bold text-ink">{s.openTitle}</h2>
            <ul className="mt-5 space-y-3">{s.open.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />{n}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{s.sharedTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{s.sharedLead}</p>
            <ul className="mt-5 space-y-3">{s.shared.map(n => <li key={n} className="flex gap-2.5 text-[15.5px] text-ink"><ServerCog className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{n}</li>)}</ul>
            <p className="mt-6"><Link to={path('privacy')} className="font-semibold text-brand underline-offset-4 hover:underline">{s.privacyLink}</Link></p>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-sec-faq">
        <FaqList title={s.faqTitle} faq={s.faq} id="h-sec-faq" />
      </Section>
      <CtaBand />
    </>
  );
}

const archIcons: Record<ArchIcon, LucideIcon> = {
  users: MonitorSmartphone, gate: LockKeyhole, server: ServerCog, database: Database, log: ScrollText, radar: Radar,
  backup: DatabaseBackup, test: FlaskConical, home: Building2, eye: Eye, key: KeyRound, ai: Bot,
};

export function Architecture({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.architecture;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead}>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={`${path('demo')}?source=architecture`} variant="accent" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('security')} variant="outline">{a.securityLink}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-arch-diagram">
        <SectionHead title={a.diagramTitle} lead={a.diagramLead} id="h-arch-diagram" />
        <figure aria-label={a.diagramAria} data-testid="arch-diagram" className="rounded-3xl border-2 border-dashed border-brand-200 bg-brand-50/50 p-4 sm:p-8">
          <ol className="grid gap-3 lg:grid-cols-4 lg:gap-0">
            {a.blocks.map((b, i) => {
              const Icon = archIcons[b.icon];
              const last = i === a.blocks.length - 1;
              return (
                <li key={b.title} data-testid="arch-block" className="flex flex-col items-center lg:flex-row lg:items-stretch">
                  <div className={`flex w-full flex-1 flex-col rounded-2xl p-5 shadow-card ring-1 ${last ? 'bg-navy text-white ring-navy' : 'bg-white ring-slate-200'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${last ? 'bg-white/10' : 'bg-brand-50'}`}><Icon className={`h-7 w-7 ${last ? 'text-accent' : 'text-brand'}`} aria-hidden="true" /></span>
                      <span className={`font-display text-sm font-bold ${last ? 'text-white/70' : 'text-ink-soft'}`}>{b.step}</span>
                    </div>
                    <h3 className={`mt-3 font-display text-lg font-bold ${last ? 'text-white' : 'text-ink'}`}>{b.title}</h3>
                    <p className={`mt-1.5 flex-1 text-[15px] leading-relaxed ${last ? 'text-white/85' : 'text-ink-muted'}`}>{b.text}</p>
                    <p className={`mt-3 text-xs font-semibold uppercase tracking-wide ${last ? 'text-accent' : 'text-brand'}`}>{b.tech}</p>
                  </div>
                  {!last && <><ArrowDown className="my-1 h-5 w-5 text-brand lg:hidden" aria-hidden="true" /><ArrowRight className="mx-1 hidden h-5 w-5 shrink-0 self-center text-brand lg:block" aria-hidden="true" /></>}
                </li>
              );
            })}
          </ol>
          <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-brand-100">
            <p className="flex items-center gap-2 font-display text-[16px] font-bold text-ink"><ShieldCheck className="h-5 w-5 text-accent-700" aria-hidden="true" />{a.shieldTitle}</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {a.shield.map(x => { const Icon = archIcons[x.icon]; return <li key={x.text} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{x.text}</li>; })}
            </ul>
          </div>
          <div className="mt-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-soft"><ArrowLeftRight className="h-4 w-4" aria-hidden="true" />{a.connectTitle}</p>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {a.connects.map(x => <li key={x.title} className="rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200"><p className="text-[14.5px] font-semibold text-ink">{x.title}</p><p className="text-[13.5px] text-ink-muted">{x.text}</p></li>)}
            </ul>
          </div>
        </figure>
      </Section>

      <Section tone="canvas" labelledBy="h-arch-assure">
        <SectionHead title={a.assurancesTitle} lead={a.assurancesLead} id="h-arch-assure" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="arch-assurances">
          {a.assurances.map(x => { const Icon = archIcons[x.icon]; return (
            <li key={x.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white"><Icon className="h-6 w-6" aria-hidden="true" /></span>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p>
            </li>
          ); })}
        </ul>
      </Section>

      <Section tone="navy" labelledBy="h-arch-numbers">
        <SectionHead title={a.numbersTitle} lead={a.numbersNote} id="h-arch-numbers" light />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {a.numbers.map(x => <li key={x.label}><p className="font-display text-4xl font-bold text-accent">{x.value}</p><p className="mt-1 text-[15px] leading-snug text-white/80">{x.label}</p></li>)}
        </ul>
      </Section>

      <Section labelledBy="h-arch-stack">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-arch-stack" className="font-display text-2xl font-bold text-ink">{a.stackTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{a.stackLead}</p>
            <dl className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {a.stack.map(x => <div key={x.label} className="grid gap-1 p-4 sm:grid-cols-[180px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{x.label}</dt><dd className="text-[15px] text-ink">{x.items}</dd></div>)}
            </dl>
            <h2 className="mt-10 font-display text-2xl font-bold text-ink">{a.notesTitle}</h2>
            <ul className="mt-4 space-y-3">{a.notes.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />{n}</li>)}</ul>
            <p className="mt-6"><Link to={path('security')} className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline">{a.securityLink}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></p>
          </div>
          <FaqList title={a.faqTitle} faq={a.faq} id="h-arch-faq" />
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
