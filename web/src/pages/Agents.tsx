import { ArrowLeft, ArrowRight, Check, ClipboardList, Cpu, Eye, Info, ShieldCheck, ShieldOff, Zap, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AgentCode, PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { Gallery } from '../components/Shot';
import { LinkButton, Section, SectionHead } from '../components/ui';
import { agentCard, type AgentIcon, type AgentLevel } from '../content/vi/agents';
import { SolutionIcon } from '../components/icons';
import { BrandGlyph } from '../components/brandGlyphs';

type GlyphIcon = (p: { className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }) => JSX.Element;
const glyph = (n: AgentIcon): GlyphIcon => function AgentGlyph({ className }) { return <BrandGlyph name={n} className={className} />; };
export const agentIcons: Record<AgentIcon, GlyphIcon> = {
  intel: glyph('intel'), profit: glyph('profit'), field: glyph('field'), bim: glyph('bim'), benchmark: glyph('benchmark'), carbon: glyph('carbon'), tender: glyph('tender'),
  contract: glyph('contract'), material: glyph('material'), budget: glyph('budget'), purchase: glyph('purchase'), supplier: glyph('supplier'), cash: glyph('cash'),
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
                          <h4 className="font-display text-[17px] font-bold leading-snug text-ink"><Link to={path(`agent:${ag.code}`)} className="hover:text-brand hover:underline underline-offset-4">{ag.name}</Link></h4>
                          <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${levelCls[ag.level]}`}>{a.labels.level}: {a.levels[ag.level].name}</span>
                        </div>
                      </div>
                      <dl className="mt-4 flex-1 space-y-3 text-[14.5px] leading-relaxed">
                        <div><dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">{a.labels.trigger}</dt><dd className="mt-0.5 text-ink">{ag.trigger}</dd></div>
                        <div><dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">{a.labels.does}</dt>
                          <dd><ul className="mt-1 space-y-1.5">{ag.does.map(d => <li key={d} className="flex gap-2 text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{d}</li>)}</ul></dd></div>
                        <div className="rounded-lg bg-red-50 p-3 ring-1 ring-red-100"><dt className="text-xs font-bold uppercase tracking-wide text-red-800">{a.labels.never}</dt><dd className="mt-0.5 text-ink">{ag.never}</dd></div>
                      </dl>
                      <Link to={path(`agent:${ag.code}`)} data-testid="agent-detail-link" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline">{a.detailLabels.more}<span className="sr-only">: {ag.name}</span><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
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

export function AgentDetail({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.agents;
  const L = a.detailLabels;
  const code = page.param as AgentCode;
  const card = agentCard(c, code);
  const d = a.details[code];
  const group = a.groups.find(g => g.agents.some(x => x.code === code))!;
  const Icon = agentIcons[card.icon];
  const levelIdx = levelOrder.indexOf(card.level);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={`${a.eyebrow} · ${group.title}`} title={card.name} lead={d.summary}
        aside={
          <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200" data-testid="agent-level">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50"><Icon className="h-8 w-8 text-brand" aria-hidden="true" /></span>
              <div><p className="text-xs font-bold uppercase tracking-wide text-ink-soft">{L.levelTitle}</p><p className="font-display text-lg font-bold text-ink">{a.levels[card.level].name}</p></div>
            </div>
            <ol className="mt-5 grid grid-cols-4 gap-1.5" aria-label={a.levelsTitle}>
              {levelOrder.map((k, i) => (
                <li key={k} className={`rounded-lg px-1.5 py-2 text-center text-[12px] font-semibold leading-tight ring-1 ring-inset ${i === levelIdx ? levelCls[k] + ' ring-2' : i < levelIdx ? 'bg-brand-50 text-brand ring-brand-100' : 'bg-white text-ink-soft ring-slate-200'}`} aria-current={i === levelIdx ? 'step' : undefined}>{a.levels[k].name}</li>
              ))}
            </ol>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">{a.levels[card.level].text}</p>
            <p className="mt-2 text-[13px] text-ink-soft">{L.levelNote}</p>
          </div>
        }>
        <dl className="mt-6 space-y-2 text-[15px]">
          <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-ink">{a.labels.trigger}:</dt><dd className="text-ink-muted">{card.trigger}</dd></div>
          <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-ink">{L.who}:</dt><dd className="text-ink-muted">{d.who}</dd></div>
        </dl>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('demo')}?module=AI`} variant="accent" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('ai-agents')} variant="outline">{L.allAgents}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-agent-what">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-6">
            <h2 id="h-agent-what" className="font-display text-xl font-bold text-ink">{a.labels.does}</h2>
            <ul className="mt-4 space-y-2.5">{card.does.map(x => <li key={x} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display text-xl font-bold text-ink">{L.reads}</h2>
            <ul className="mt-4 space-y-2.5" data-testid="agent-reads">{d.reads.map(x => <li key={x} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><Eye className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display text-xl font-bold text-ink">{L.result}</h2>
            <ul className="mt-4 space-y-2.5">{d.result.map(x => <li key={x} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><ClipboardList className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-agent-example">
        <SectionHead title={L.example} lead={L.exampleNote} id="h-agent-example" />
        <ol className={`grid gap-4 ${d.example.length >= 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
          {d.example.map((f, i) => (
            <li key={f} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <p className="mt-3 text-[15px] font-medium leading-snug text-ink">{f}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-agent-guard">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 id="h-agent-guard" className="font-display text-2xl font-bold text-ink">{L.guardTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{L.guardLead}</p>
            <div className="mt-5 rounded-2xl bg-red-50 p-5 ring-1 ring-red-100" data-testid="agent-never">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-red-800"><ShieldOff className="h-5 w-5" aria-hidden="true" />{a.labels.never}</p>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink">{card.never}</p>
            </div>
            <ul className="mt-5 space-y-2.5">{L.guards.map(x => <li key={x} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
          <div className="rounded-2xl bg-navy p-6 text-white">
            <h2 className="font-display text-xl font-bold">{L.providersTitle}</h2>
            <ul className="mt-4 space-y-3">
              {a.providers.map(p => <li key={p.name} className="flex gap-2.5"><Cpu className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" /><span><span className="font-semibold">{p.name}</span><span className="block text-[14px] text-white/75">{p.models}{p.note ? ` – ${p.note}` : ''}</span></span></li>)}
            </ul>
            <p className="mt-4 text-[14px] leading-relaxed text-white/75">{a.providersNote}</p>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-agent-more">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="h-agent-more" className="font-display text-xl font-bold text-ink">{L.related}</h2>
            <Link to={path(`solution:${d.related}`)} className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 hover:ring-brand" data-testid="agent-related">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50"><SolutionIcon k={d.related} className="h-7 w-7" /></span>
              <span className="font-semibold text-ink">{c.solutions[d.related].name}</span><ArrowRight className="ml-auto h-4 w-4 text-brand" aria-hidden="true" />
            </Link>
            <p className="mt-5"><Link to={path('ai-agents')} className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{L.allAgents}</Link></p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-ink">{L.sameGroup}: {group.title}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {group.agents.filter(x => x.code !== code).map(x => { const I = agentIcons[x.icon]; return (
                <li key={x.code}><Link to={path(`agent:${x.code}`)} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200 hover:ring-brand">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50"><I className="h-5 w-5 text-brand" aria-hidden="true" /></span>
                  <span className="text-[15px] font-semibold text-ink">{x.name}</span></Link></li>
              ); })}
              {group.agents.length === 1 && a.groups.filter(g => g !== group).flatMap(g => g.agents).slice(0, 4).map(x => { const I = agentIcons[x.icon]; return (
                <li key={x.code}><Link to={path(`agent:${x.code}`)} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200 hover:ring-brand">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50"><I className="h-5 w-5 text-brand" aria-hidden="true" /></span>
                  <span className="text-[15px] font-semibold text-ink">{x.name}</span></Link></li>
              ); })}
            </ul>
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
