import { ArrowDown, ArrowLeftRight, ArrowRight, Bot, Check, Fingerprint, Info, Layers, ListChecks, Lock, Radar, ServerCog, ShieldCheck, Workflow, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { LinkButton, Section, SectionHead } from '../components/ui';
import type { Faq, LayerIcon, SliceTone } from '../content/vi/tech';

const layerIcons: Record<LayerIcon, LucideIcon> = {
  identity: Fingerprint, access: Lock, workflow: ListChecks, data: ShieldCheck, app: Layers, monitor: Radar, ai: Bot, ops: ServerCog,
};

/** Slice colours: light at the top (user-facing), dark at the bottom (data). All text pairs meet WCAG AA. */
const toneClass: Record<SliceTone, { band: string; label: string; chip: string }> = {
  client: { band: 'bg-brand-50 ring-brand-100', label: 'text-brand', chip: 'bg-white text-ink ring-brand-100' },
  edge: { band: 'bg-slate-100 ring-slate-200', label: 'text-ink-muted', chip: 'bg-white text-ink ring-slate-200' },
  api: { band: 'bg-brand-100 ring-brand-200', label: 'text-brand-800', chip: 'bg-white text-ink ring-brand-200' },
  app: { band: 'bg-brand ring-brand-700', label: 'text-white/85', chip: 'bg-white/10 text-white ring-white/25' },
  infra: { band: 'bg-brand-800 ring-brand-900', label: 'text-white/85', chip: 'bg-white/10 text-white ring-white/25' },
  data: { band: 'bg-brand-900 ring-brand-900', label: 'text-accent', chip: 'bg-white/10 text-white ring-white/25' },
};
const darkTone = (t: SliceTone) => t === 'app' || t === 'infra' || t === 'data';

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
                <ul className="mt-4 space-y-2.5">
                  {l.items.map(it => <li key={it} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{it}</li>)}
                </ul>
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

      <Section labelledBy="h-arch-stack">
        <SectionHead eyebrow={a.stackEyebrow} title={a.stackTitle} lead={a.stackLead} id="h-arch-stack" />
        <figure aria-label={a.stackAria} data-testid="tech-stack">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
            <ol className="space-y-2">
              {a.slices.map((s, i) => {
                const t = toneClass[s.tone];
                return (
                  <li key={s.id}>
                    <a href={`#slice-${s.id}`} data-testid="tech-slice" className={`group flex flex-col gap-3 rounded-2xl p-4 ring-1 transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:gap-5 sm:p-5 ${t.band}`}>
                      <div className="sm:w-56 sm:shrink-0">
                        <p className={`text-xs font-bold uppercase tracking-wider ${t.label}`}>{s.label}</p>
                        <p className={`font-display text-[17px] font-bold ${darkTone(s.tone) ? 'text-white' : 'text-ink'}`}>{s.title}</p>
                      </div>
                      <ul className="flex flex-wrap gap-1.5">
                        {s.tech.map(x => <li key={x} className={`rounded-full px-2.5 py-1 text-[13px] font-medium ring-1 ${t.chip}`}>{x}</li>)}
                      </ul>
                    </a>
                    {i < a.slices.length - 1 && <ArrowDown className="mx-auto mt-2 h-4 w-4 text-ink-soft" aria-hidden="true" />}
                  </li>
                );
              })}
            </ol>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-soft">{a.crossTitle}</p>
              <ul className="grid h-[calc(100%-1.5rem)] gap-2 sm:grid-cols-3 lg:grid-cols-1">
                {a.cross.map(x => (
                  <li key={x.title} className="flex flex-col justify-center rounded-2xl border-2 border-dashed border-accent bg-accent-50 p-4">
                    <p className="font-display text-[16px] font-bold text-ink">{x.title}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-muted">{x.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-8">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-soft"><ArrowLeftRight className="h-4 w-4" aria-hidden="true" />{a.outsideTitle}</p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {a.outside.map(x => (
                <li key={x.title} className="rounded-2xl border border-slate-200 p-4">
                  <p className="font-display text-[16px] font-bold text-ink">{x.title}</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">{x.tech.map(t => <li key={t} className="rounded-full bg-canvas px-2.5 py-0.5 text-[12.5px] font-medium text-ink ring-1 ring-slate-200">{t}</li>)}</ul>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{x.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </figure>
      </Section>

      <Section tone="canvas" labelledBy="h-arch-detail">
        <SectionHead title={a.detailTitle} id="h-arch-detail" />
        <ol className="grid gap-6 lg:grid-cols-2">
          {a.slices.map(s => (
            <li key={s.id} id={`slice-${s.id}`} className="scroll-mt-24 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-accent-700">{s.label}</p>
              <h3 className="font-display text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-1 text-[15px] text-ink-muted">{s.summary}</p>
              <ul className="mt-4 space-y-2.5">
                {s.points.map(p => <li key={p} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{p}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-arch-flow">
        <SectionHead title={a.flowTitle} lead={a.flowLead} id="h-arch-flow" />
        <ol className="grid gap-4 md:grid-cols-5">
          {a.flow.map((f, i) => (
            <li key={f} className="relative rounded-2xl bg-canvas p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <p className="mt-3 text-[15px] leading-snug text-ink">{f}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="navy" labelledBy="h-arch-numbers">
        <SectionHead title={a.numbersTitle} lead={a.numbersNote} id="h-arch-numbers" light />
        <ul className="grid gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {a.numbers.map(x => <li key={x.label}><p className="font-display text-4xl font-bold text-accent">{x.value}</p><p className="mt-1 text-[15px] leading-snug text-white/80">{x.label}</p></li>)}
        </ul>
      </Section>

      <Section labelledBy="h-arch-principles">
        <SectionHead title={a.principlesTitle} id="h-arch-principles" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {a.principles.map(p => <li key={p.title} className="rounded-2xl border border-slate-200 p-6"><Workflow className="h-6 w-6 text-brand" aria-hidden="true" /><h3 className="mt-3 font-display text-[17px] font-bold text-ink">{p.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{p.text}</p></li>)}
        </ul>
      </Section>

      <Section tone="canvas" labelledBy="h-arch-notes">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-arch-notes" className="font-display text-2xl font-bold text-ink">{a.notesTitle}</h2>
            <ul className="mt-5 space-y-3">{a.notes.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />{n}</li>)}</ul>
            <p className="mt-6"><Link to={path('security')} className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline">{a.securityLink}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></p>
          </div>
          <FaqList title={a.faqTitle} faq={a.faq} id="h-arch-faq" />
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
