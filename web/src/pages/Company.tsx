import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BellRing, Building2, Check, Cpu, Database, Eye, FileStack, Fingerprint, FlaskConical, Flame, HeartHandshake, KeyRound, Layers, Lightbulb, Mail, MapPin, Phone, Scale, ScrollText, ShieldCheck, Sparkles, Target, Users, Workflow } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { site, telHref } from '../config/site';
import { track } from '../lib/analytics';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
import { PageHero } from '../components/PageHero';
import { ShotFrame, useLightbox } from '../components/Shot';
import { CtaBand } from '../components/CtaBand';
import { SolutionIcon } from '../components/icons';

export function Platform({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pages.platform;
  const lb = useLightbox(['executive360']);
  const tourLb = useLightbox(p.tour.map(t => t.shot));
  const spotLb = useLightbox(['approvalSteps']);
  const [tab, setTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const coreIcons = [Database, KeyRound, Fingerprint, ScrollText, Workflow, BellRing, FileStack, FlaskConical];
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = p.tour.length;
    const next = e.key === 'ArrowRight' ? (tab + 1) % n : e.key === 'ArrowLeft' ? (tab + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); setTab(next); tabRefs.current[next]?.focus();
  };
  const t = p.tour[tab];
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}
        aside={<><ShotFrame id="executive360" priority caption onOpen={() => lb.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{lb.node}</>}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('demo')} variant="accent" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('consultation')} variant="outline" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </PageHero>

      <section className="bg-navy" aria-label={p.eyebrow}>
        <Container>
          <dl className="grid grid-cols-2 divide-white/10 py-8 lg:grid-cols-4 lg:divide-x" data-testid="platform-proof">
            {p.proof.map(x => (
              <div key={x.label} className="flex flex-col px-2 py-4 lg:px-8">
                <dt className="order-2 mt-1 text-[14.5px] leading-snug text-white/75">{x.label}</dt>
                <dd className="order-1 font-display text-[34px] font-extrabold tracking-tight text-accent sm:text-[40px]">{x.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section labelledBy="h-life">
        <SectionHead eyebrow={p.lifecycleEyebrow} title={p.lifecycleTitle} lead={p.lifecycleLead} id="h-life" />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" data-testid="platform-lifecycle">
          {p.lifecycle.map((st, i) => (
            <li key={st.title} className="relative flex flex-col rounded-2xl bg-canvas p-5 ring-1 ring-slate-200">
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                {i < p.lifecycle.length - 1 && <span className="hidden h-0.5 flex-1 bg-gradient-to-r from-brand/40 to-transparent xl:block" aria-hidden="true" />}
              </span>
              <h3 className="mt-3 font-display text-[17px] font-bold leading-snug text-ink">{st.title}</h3>
              <p className="mt-1.5 flex-1 text-[14px] leading-relaxed text-ink-muted">{st.text}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {st.modules.map(k => (
                  <li key={k}><Link to={path(`solution:${k}`)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 text-[13px] font-semibold text-brand ring-1 ring-slate-200 transition hover:ring-brand/50">
                    <SolutionIcon k={k} className="h-4 w-4" />{c.solutions[k].name}
                  </Link></li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="canvas" labelledBy="h-tour">
        <SectionHead eyebrow={p.tourEyebrow} title={p.tourTitle} lead={p.tourLead} id="h-tour" />
        <div role="tablist" aria-labelledby="h-tour" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" data-testid="platform-tour-tabs">
          {p.tour.map((x, i) => (
            <button key={x.label} type="button" role="tab" id={`tour-tab-${i}`} aria-selected={i === tab} aria-controls="tour-panel" tabIndex={i === tab ? 0 : -1}
              ref={el => { tabRefs.current[i] = el; }} onClick={() => setTab(i)} onKeyDown={onTabKey}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${i === tab ? 'bg-navy text-white shadow-card' : 'bg-white text-ink ring-1 ring-slate-200 hover:ring-brand/50'}`}>
              <SolutionIcon k={x.module} className="h-4 w-4" />{x.label}
            </button>
          ))}
        </div>
        <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${tab}`} className="mt-6 grid items-center gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-700">{c.solutions[t.module].product}</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-ink sm:text-[28px]">{t.title}</h3>
            <ul className="mt-5 space-y-3">{t.points.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
            <Link to={path(`solution:${t.module}`)} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">{c.ui.cta.details}: {c.solutions[t.module].name}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <ShotFrame key={t.shot} id={t.shot} caption onOpen={() => tourLb.openAt(tab)} sizes="(min-width: 1024px) 720px, 100vw" />
        </div>
        {tourLb.node}
      </Section>

      <Section labelledBy="h-core">
        <SectionHead eyebrow={p.coreEyebrow} title={p.coreTitle} lead={p.coreLead} id="h-core" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-testid="platform-core">
          {p.pillars.map((x, i) => {
            const Icon = coreIcons[i % coreIcons.length];
            return (
              <li key={x.title} className="rounded-2xl border border-slate-200 p-6 transition hover:border-brand/40">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand ring-1 ring-brand-100"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h3 className="mt-4 font-display text-[17px] font-bold text-ink">{x.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{x.text}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tone="navy" labelledBy="h-spot">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]" data-testid="platform-spotlight">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">{p.spotlightEyebrow}</p>
            <h2 id="h-spot" className="mt-3 font-display text-[28px] font-bold leading-tight text-white sm:text-[34px]">{p.spotlightTitle}</h2>
            <p className="mt-5 text-[16px] leading-relaxed text-white/80">{p.spotlightText}</p>
            <ul className="mt-6 space-y-3">{p.spotlightPoints.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] text-white/90"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{x}</li>)}</ul>
            <Link to={path('solution:approvals')} className="mt-7 inline-flex items-center gap-1.5 font-semibold text-accent hover:underline">{c.ui.cta.details}: {c.solutions.approvals.name}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="[&_figcaption]:text-white/70">
            <ShotFrame id="approvalSteps" caption onOpen={() => spotLb.openAt(0)} sizes="(min-width: 1024px) 680px, 100vw" />
            {spotLb.node}
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-ext">
        <SectionHead title={p.extensionsTitle} id="h-ext" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.extensions.map(x => (
            <li key={x.title} className="flex flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <h3 className="font-display text-lg font-bold text-ink">{x.title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{x.text}</p>
              {x.to && <Link to={path(`solution:${x.to}`)} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">{c.ui.cta.details}<span className="sr-only">: {x.title}</span><ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>}
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid gap-5 md:grid-cols-2" data-testid="platform-deep-links">
          {([['security', c.security, ShieldCheck], ['architecture', c.architecture, Layers]] as const).map(([id, x, Icon]) => (
            <li key={id}>
              <Link to={path(id)} className="flex h-full items-start gap-4 rounded-2xl bg-navy p-6 text-white transition hover:-translate-y-0.5">
                <Icon className="h-8 w-8 shrink-0 text-accent" aria-hidden="true" />
                <span><span className="block font-display text-lg font-bold">{x.eyebrow}</span><span className="mt-1 block text-[15px] leading-relaxed text-white/80">{x.metaDescription}</span><span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">{c.ui.cta.details}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span></span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-tech">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-tech" className="font-display text-2xl font-bold text-ink">{p.techTitle}</h2>
            <ul className="mt-5 space-y-3">{p.tech.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] text-ink"><Cpu className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{c.ui.solution.scope}</h2>
            <ul className="mt-5 space-y-3">{p.notes.map(x => <li key={x} className="rounded-xl bg-amber-50 p-4 text-[15px] text-ink ring-1 ring-amber-200">{x}</li>)}</ul>
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function About({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.pages.about;
  const valueIcons = [Flame, HeartHandshake, Scale, Lightbulb];
  const ecoIcons = [Building2, Users, Sparkles];
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead}
        aside={
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/20 shadow-card ring-1 ring-navy" data-testid="about-stats">
            {a.stats.map(s => (
              <div key={s.label} className="flex flex-col justify-between bg-navy p-6 sm:p-7">
                <dt className="order-2 mt-2 text-[14.5px] leading-snug text-white/75">{s.label}</dt>
                <dd className="order-1 font-display text-4xl font-extrabold tracking-tight text-accent sm:text-[44px]">{s.value}</dd>
              </div>
            ))}
          </dl>
        }>
        <p className="mt-6 font-display text-lg font-bold text-accent-700">{c.ui.footer.slogan}</p>
      </PageHero>

      <Section labelledBy="h-story">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-700">{a.storyEyebrow}</p>
            <h2 id="h-story" className="mt-3 font-display text-[28px] font-bold leading-tight text-ink sm:text-[34px]">{a.storyTitle}</h2>
            <div className="mt-6 space-y-5">{a.story.map(t => <p key={t} className="text-[16.5px] leading-relaxed text-ink-muted">{t}</p>)}</div>
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-ink">{a.timelineTitle}</h3>
            <ol className="relative mt-6 space-y-6 border-l-2 border-brand-100 pl-7" data-testid="about-timeline">
              {a.timeline.map((t, i) => (
                <li key={t.year + t.title} className="relative">
                  <span className={`absolute -left-[37px] top-1 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${i === a.timeline.length - 1 ? 'bg-accent' : 'bg-brand'}`} aria-hidden="true" />
                  <p className="font-display text-sm font-bold text-accent-700">{t.year}</p>
                  <p className="mt-0.5 font-display text-[17px] font-bold text-ink">{t.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-muted">{t.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-vm">
        <h2 id="h-vm" className="sr-only">{a.vision.title} · {a.mission.title}</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-navy p-8 text-white sm:p-10">
            <Eye className="h-8 w-8 text-accent" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl font-bold">{a.vision.title}</h3>
            <p className="mt-3 text-[17px] leading-relaxed text-white/85">{a.vision.text}</p>
          </div>
          <div className="rounded-2xl bg-white p-8 shadow-card ring-1 ring-slate-200 sm:p-10">
            <Target className="h-8 w-8 text-brand" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl font-bold text-ink">{a.mission.title}</h3>
            <p className="mt-3 text-[17px] leading-relaxed text-ink">{a.mission.text}</p>
            <ul className="mt-5 space-y-2.5">{a.missionPoints.map(t => <li key={t} className="flex gap-2.5 text-[15px] leading-relaxed text-ink-muted"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{t}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section labelledBy="h-values">
        <SectionHead title={a.valuesTitle} id="h-values" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {a.values.map((x, i) => { const Icon = valueIcons[i % valueIcons.length]; return (
            <li key={x.title} className="rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-0.5 hover:shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent-700"><Icon className="h-6 w-6" aria-hidden="true" /></span>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p>
            </li>
          ); })}
        </ul>
      </Section>

      <Section tone="canvas" labelledBy="h-philosophy">
        <SectionHead title={a.philosophyTitle} id="h-philosophy" />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {a.philosophy.map((x, i) => (
            <li key={x.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <span className="font-display text-3xl font-extrabold text-brand" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 font-display text-[17px] font-bold text-ink">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-eco">
        <SectionHead title={a.ecosystemTitle} lead={a.ecosystemLead} id="h-eco" />
        <ul className="grid gap-5 md:grid-cols-3">
          {a.ecosystem.map((x, i) => { const Icon = ecoIcons[i % ecoIcons.length]; return (
            <li key={x.title} className={`rounded-2xl p-7 ${i === 0 ? 'bg-navy text-white' : 'border border-slate-200 bg-white'}`}>
              <Icon className={`h-8 w-8 ${i === 0 ? 'text-accent' : 'text-brand'}`} aria-hidden="true" />
              <h3 className={`mt-4 font-display text-xl font-bold ${i === 0 ? 'text-white' : 'text-ink'}`}>{x.title}</h3>
              <p className={`mt-2 text-[15px] leading-relaxed ${i === 0 ? 'text-white/80' : 'text-ink-muted'}`}>{x.text}</p>
            </li>
          ); })}
        </ul>
      </Section>

      <Section tone="canvas" labelledBy="h-awards">
        <SectionHead title={a.awardsTitle} lead={a.awardsNote} id="h-awards" />
        <ul className="grid gap-5 md:grid-cols-3" data-testid="about-awards">
          {a.awards.map(x => (
            <li key={x.title} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200">
              <img src={`${x.image}.webp`} srcSet={`${x.image}-280.webp 280w, ${x.image}.webp 560w`} sizes="(min-width: 768px) 380px, 100vw"
                width={560} height={470} loading="lazy" decoding="async" alt={x.imageAlt} className="aspect-[6/5] w-full object-cover" />
              <div className="flex gap-3.5 border-t border-slate-100 p-6">
                <Award className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" aria-hidden="true" />
                <div>
                  <p className="font-display text-sm font-bold text-accent-700">{x.year}</p>
                  <h3 className="mt-0.5 font-display text-[17px] font-bold leading-snug text-ink">{x.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{x.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-team">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-team" className="font-display text-2xl font-bold text-ink sm:text-3xl">{a.founderTitle}</h2>
            <div className="mt-6 grid gap-6 overflow-hidden rounded-2xl bg-navy text-white sm:grid-cols-[220px_1fr]" data-testid="about-founder">
              <img src="/images/company/founder.webp" srcSet="/images/company/founder-320.webp 320w, /images/company/founder.webp 640w" sizes="(min-width: 640px) 220px, 100vw"
                width={640} height={800} loading="lazy" decoding="async" alt={a.founderPhotoAlt} className="h-full w-full object-cover sm:aspect-auto aspect-[4/5]" />
              <div className="flex flex-col justify-center p-6 sm:py-8 sm:pl-0 sm:pr-8">
                <p className="font-display text-2xl font-bold">{a.founderName}</p>
                <p className="mt-1 text-sm font-semibold text-accent">{a.founderRole}</p>
                <p className="mt-4 text-[15.5px] leading-relaxed text-white/85">{a.founderText}</p>
              </div>
            </div>
            <h2 className="mt-10 font-display text-2xl font-bold text-ink">{a.xflowTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{a.xflowText}</p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{a.techTitle}</h2>
            <ul className="mt-6 space-y-3">{a.tech.map(t => <li key={t} className="flex gap-2.5 text-[15.5px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{t}</li>)}</ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to={path('platform')} variant="outline" arrow>{c.ui.nav.platform}</LinkButton>
              {site.appUrl && <LinkButton to={site.appUrl} variant="ghost">{c.ui.nav.signIn}</LinkButton>}
            </div>
          </div>
        </div>
        <div className="mt-16 grid items-center gap-10 lg:grid-cols-[1.35fr_1fr]">
          <figure>
            <img src="/images/company/team.webp" srcSet="/images/company/team-800.webp 800w, /images/company/team.webp 1448w" sizes="(min-width: 1024px) 700px, 100vw"
              width={1448} height={1086} loading="lazy" decoding="async" alt={a.teamPhotoAlt} className="w-full rounded-2xl shadow-card ring-1 ring-slate-200" />
            <figcaption className="mt-3 text-sm text-ink-soft">{a.teamPhotoCaption}</figcaption>
          </figure>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{a.teamTitle}</h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-ink-muted">{a.teamText}</p>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-offices">
        <SectionHead title={a.officesTitle} lead={a.companyName} id="h-offices" />
        {(site.contact.phone || site.contact.email) && (
          <p className="-mt-6 mb-8 flex flex-wrap gap-x-6 gap-y-2 text-[15.5px]" data-testid="about-contact">
            {site.contact.phone && <a href={telHref(site.contact.phone)} onClick={() => track('click_phone', { placement: 'about' })} className="inline-flex items-center gap-2 font-semibold text-brand hover:underline"><Phone className="h-4 w-4" aria-hidden="true" />{site.contact.phone}</a>}
            {site.contact.email && <a href={`mailto:${site.contact.email}`} onClick={() => track('click_email', { placement: 'about' })} className="inline-flex items-center gap-2 font-semibold text-brand hover:underline"><Mail className="h-4 w-4" aria-hidden="true" />{site.contact.email}</a>}
          </p>
        )}
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-4" data-testid="about-offices">
          {a.offices.map(o => (
            <li key={o.address} className="flex gap-3.5 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <MapPin className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
              <div><p className="font-display text-[17px] font-bold text-ink">{o.city}</p><address className="mt-1 text-[15px] not-italic leading-relaxed text-ink-muted">{o.address}</address></div>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}

export function Privacy({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const l = c.legal;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} title={l.title} lead={l.intro}>
        <p className="mt-4 text-sm text-ink-soft">{l.updatedLabel}: {site.consentVersion}</p>
      </PageHero>
      <Container className="max-w-[860px] pb-20">
        {l.sections.map(s => (
          <section key={s.title} className="mt-10">
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">{s.title}</h2>
            {s.items && <ul className="mt-4 list-disc space-y-2 pl-6 text-[16px] leading-relaxed text-ink">{s.items.map(i => <li key={i}>{i}</li>)}</ul>}
            {s.paragraphs?.map(p => <p key={p} className="mt-4 text-[16px] leading-relaxed text-ink">{p}</p>)}
          </section>
        ))}
      </Container>
    </>
  );
}

export function NotFound() {
  const { c, path } = useLocale();
  return (
    <Container className="py-24 text-center">
      <p className="font-display text-6xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-ink">{c.ui.notFound.title}</h1>
      <p className="mt-3 text-lg text-ink-muted">{c.ui.notFound.text}</p>
      <div className="mt-8 flex justify-center gap-3">
        <LinkButton to={path('home')}>{c.ui.cta.backHome}</LinkButton>
        <Link to={path('solutions')} className="inline-flex h-11 items-center px-4 font-semibold text-brand">{c.ui.nav.allSolutions} →</Link>
      </div>
    </Container>
  );
}
