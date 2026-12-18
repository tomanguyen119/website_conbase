import { Link } from 'react-router-dom';
import { ArrowRight, Check, Cpu, Eye, Layers, ShieldCheck, Target, UserRound } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { site } from '../config/site';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
import { PageHero } from '../components/PageHero';
import { ShotFrame, useLightbox } from '../components/Shot';
import { CtaBand } from '../components/CtaBand';

export function Platform({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pages.platform;
  const lb = useLightbox(['executive360']);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}
        aside={<><ShotFrame id="executive360" priority caption onOpen={() => lb.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{lb.node}</>} />
      <Section labelledBy="h-pillars">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.pillars.map(x => <li key={x.title} className="rounded-2xl border border-slate-200 p-6"><h2 className="font-display text-lg font-bold text-ink">{x.title}</h2><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p></li>)}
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
      <Section tone="canvas" labelledBy="h-ext">
        <SectionHead title={p.extensionsTitle} id="h-ext" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.extensions.map(x => <li key={x.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200"><h3 className="font-display text-lg font-bold text-ink">{x.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p></li>)}
        </ul>
      </Section>
      <Section labelledBy="h-tech">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-tech" className="font-display text-2xl font-bold text-ink">{p.techTitle}</h2>
            <ul className="mt-5 space-y-3">{p.tech.map(t => <li key={t} className="flex gap-2.5 text-[15.5px] text-ink"><Cpu className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{t}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{c.ui.solution.scope}</h2>
            <ul className="mt-5 space-y-3">{p.notes.map(t => <li key={t} className="rounded-xl bg-amber-50 p-4 text-[15px] text-ink ring-1 ring-amber-200">{t}</li>)}</ul>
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
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead}>
        <p className="mt-6 font-display text-lg font-bold text-accent-700">{c.ui.footer.slogan}</p>
      </PageHero>
      <Section labelledBy="h-vm">
        <h2 id="h-vm" className="sr-only">{a.vision.title} · {a.mission.title}</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {[{ ...a.vision, Icon: Eye }, { ...a.mission, Icon: Target }].map(({ title, text, Icon }) => (
            <div key={title} className="rounded-2xl bg-navy p-8 text-white">
              <Icon className="h-7 w-7 text-accent" aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-bold">{title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-white/80">{text}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="canvas" labelledBy="h-philosophy">
        <SectionHead title={a.philosophyTitle} id="h-philosophy" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {a.philosophy.map(x => <li key={x.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200"><h3 className="font-display text-[17px] font-bold text-ink">{x.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p></li>)}
        </ul>
      </Section>
      <Section labelledBy="h-team">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-team" className="font-display text-2xl font-bold text-ink sm:text-3xl">{a.founderTitle}</h2>
            <div className="mt-6 flex gap-5 rounded-2xl border border-slate-200 p-6">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand"><UserRound className="h-7 w-7" aria-hidden="true" /></span>
              <div><p className="font-display text-xl font-bold text-ink">{a.founderName}</p><p className="text-sm font-semibold text-accent-700">{a.founderRole}</p><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{a.founderText}</p></div>
            </div>
            <h2 className="mt-10 font-display text-2xl font-bold text-ink">{a.teamTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{a.teamText}</p>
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
