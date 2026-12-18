import { ArrowRight, BarChart3, Boxes, Building, Calculator, Check, ClipboardList, Cpu, FileSignature, Gavel, HardHat, Info, Leaf, Network, ShieldCheck, ShieldOff, ShoppingCart, TrendingUp, Truck, Wallet, Zap, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { Gallery } from '../components/Shot';
import { LinkButton, Section, SectionHead } from '../components/ui';
import type { AgentIcon, AgentLevel } from '../content/vi/agents';

const agentIcons: Record<AgentIcon, LucideIcon> = {
  intel: Network, profit: TrendingUp, field: HardHat, bim: Building, benchmark: BarChart3, carbon: Leaf, tender: Gavel,
  contract: FileSignature, material: Boxes, budget: Calculator, purchase: ShoppingCart, supplier: Truck, cash: Wallet,
};
const levelOrder: AgentLevel[] = ['observe', 'recommend', 'propose', 'execute'];
const levelCls: Record<AgentLevel, string> = {
  observe: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  recommend: 'bg-sky-50 text-sky-800 ring-sky-600/20',
  propose: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  execute: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
};
const safetyIcons: LucideIcon[] = [ShieldCheck, ShieldOff, ClipboardList, Zap];

export function Agents({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.agents;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead}>
        <p className="mt-6 inline-flex items-start gap-2 rounded-xl bg-brand-50 px-4 py-3 text-[15px] font-semibold text-brand ring-1 ring-brand-100" data-testid="agents-providers-hero">
          <Cpu className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />{a.heroProviders}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('consultation')}?module=AI`} variant="accent" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
          <LinkButton to={`${path('demo')}?module=AI`} variant="outline" event="click_demo">{c.ui.cta.demo}</LinkButton>
        </div>
      </PageHero>

      <Section tone="canvas" labelledBy="h-levels">
        <SectionHead title={a.levelsTitle} lead={a.levelsLead} id="h-levels" />
        <ol className="grid gap-4 md:grid-cols-4">
          {levelOrder.map((k, i) => (
            <li key={k} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${levelCls[k]}`}>{a.levels[k].name}</span>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{a.levels[k].text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-agents">
        <SectionHead title={a.groupsTitle} lead={a.groupsLead} id="h-agents" />
        <div className="space-y-14">
          {a.groups.map(g => (
            <div key={g.title}>
              <h3 className="font-display text-xl font-bold text-ink">{g.title}</h3>
              <p className="mt-1 text-[15px] text-ink-muted">{g.lead}</p>
              <ul className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {g.agents.map(ag => {
                  const Icon = agentIcons[ag.icon];
                  return (
                    <li key={ag.code} data-testid="agent-card" className="flex flex-col rounded-2xl border border-slate-200 p-5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50"><Icon className="h-6 w-6 text-brand" aria-hidden="true" /></span>
                        <div className="min-w-0">
                          <h4 className="font-display text-[17px] font-bold leading-snug text-ink">{ag.name}</h4>
                          <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${levelCls[ag.level]}`}>{a.labels.level}: {a.levels[ag.level].name}</span>
                        </div>
                      </div>
                      <dl className="mt-4 flex-1 space-y-3 text-[14.5px] leading-relaxed">
                        <div><dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">{a.labels.trigger}</dt><dd className="mt-0.5 text-ink">{ag.trigger}</dd></div>
                        <div><dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">{a.labels.does}</dt>
                          <dd><ul className="mt-1 space-y-1.5">{ag.does.map(d => <li key={d} className="flex gap-2 text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{d}</li>)}</ul></dd></div>
                        <div className="rounded-lg bg-red-50 p-3 ring-1 ring-red-100"><dt className="text-xs font-bold uppercase tracking-wide text-red-800">{a.labels.never}</dt><dd className="mt-0.5 text-ink">{ag.never}</dd></div>
                      </dl>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-agent-flow">
        <SectionHead title={a.workflowTitle} lead={a.workflowLead} id="h-agent-flow" />
        <ol className="grid gap-4 md:grid-cols-5">
          {a.workflow.map((f, i) => (
            <li key={f} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <p className="mt-3 text-[15px] font-medium leading-snug text-ink">{f}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-providers">
        <SectionHead title={a.providersTitle} lead={a.providersLead} id="h-providers" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-testid="agents-providers">
          {a.providers.map(p => (
            <li key={p.name} className="flex flex-col rounded-2xl border border-slate-200 p-5">
              <h3 className="font-display text-lg font-bold text-ink">{p.name}</h3>
              <p className="mt-1 text-sm font-semibold text-brand">{p.models}</p>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-muted">{p.how}</p>
              {p.note && <p className="mt-3 flex gap-2 rounded-lg bg-amber-50 p-3 text-[13.5px] leading-snug text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />{p.note}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-4xl text-[15px] leading-relaxed text-ink-muted">{a.providersNote}</p>
      </Section>

      <Section tone="navy" labelledBy="h-agent-safety">
        <SectionHead title={a.safetyTitle} id="h-agent-safety" light />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {a.safety.map((x, i) => { const Icon = safetyIcons[i % safetyIcons.length]; return (
            <li key={x.title} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
              <Icon className="h-7 w-7 text-accent" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-bold text-white">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/80">{x.text}</p>
            </li>
          ); })}
        </ul>
      </Section>

      <Section labelledBy="h-agent-other">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-agent-other" className="font-display text-2xl font-bold text-ink">{a.otherTitle}</h2>
            <ul className="mt-5 space-y-2.5">{a.other.map(o => <li key={o} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{o}</li>)}</ul>
            <h2 className="mt-10 font-display text-2xl font-bold text-ink">{a.notesTitle}</h2>
            <ul className="mt-4 space-y-3">{a.notes.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-200"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />{n}</li>)}</ul>
            <p className="mt-6"><Link to={path('solution:ai')} className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline">{a.backToAi}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{a.faqTitle}</h2>
            <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {a.faq.map(f => (
                <details key={f.q} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">{f.q}</summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-agent-gallery">
        <SectionHead title={c.ui.solution.gallery} lead={c.ui.solution.galleryNote} id="h-agent-gallery" />
        <Gallery ids={['aiOs', 'aiAssistant']} />
      </Section>
      <CtaBand />
    </>
  );
}
