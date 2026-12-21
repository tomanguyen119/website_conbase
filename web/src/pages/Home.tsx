import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { featuredArticleKeys, industryKeys, solutionKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import type { ShotId } from '../content/shots';
import { Container, Eyebrow, LinkButton, Section, SectionHead } from '../components/ui';
import { ShotFrame, useLightbox } from '../components/Shot';
import { SolutionIcon } from '../components/icons';
import { CostAxes } from '../components/CostAxes';
import { CtaBand } from '../components/CtaBand';
import { ArticleCard } from '../components/cards';
import { BrandVideo } from '../components/BrandVideo';
import { CatalogBand } from '../components/CatalogBand';

export function Home() {
  const { c, path } = useLocale();
  const h = c.pages.home;
  const tabs = h.showcaseTabs as { label: string; shot: ShotId }[];
  const [tab, setTab] = useState(0);
  const tabShots = tabs.map(t => t.shot);
  const lb = useLightbox(tabShots);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white pb-16 pt-12 sm:pt-16 lg:pb-24">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <Container className="relative">
          <div className="mx-auto max-w-4xl text-center">
            <Eyebrow>{h.eyebrow} · Powered by xFlow AI</Eyebrow>
            <h1 className="font-display text-[34px] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[58px]">{h.heroTitle}</h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-ink-muted sm:text-xl">{h.heroLead}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton to={path('consultation')} variant="accent" size="lg" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
              <LinkButton to={path('demo')} variant="primary" size="lg" event="click_demo">{c.ui.cta.demo}</LinkButton>
              <LinkButton to={path('solutions')} variant="outline" size="lg">{c.ui.cta.explore}</LinkButton>
            </div>
          </div>
          <div className="mx-auto mt-14 max-w-6xl">
            <ShotFrame id="dashboard" priority sizes="(min-width: 1240px) 1150px, 100vw" />
            <p className="mt-3 text-center text-[13px] text-ink-soft">{h.heroNote}</p>
          </div>
          <dl className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-6 lg:grid-cols-4">
            {h.proof.map(p => (
              <div key={p.label} className="rounded-2xl bg-white p-5 text-center shadow-card ring-1 ring-slate-200">
                <dt className="sr-only">{p.label}</dt>
                <dd className="font-display text-3xl font-extrabold text-brand">{p.value}</dd>
                <dd className="mt-1 text-sm leading-snug text-ink-muted">{p.label}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Brand film */}
      <Section tone="navy" labelledBy="h-video">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <SectionHead eyebrow={h.videoEyebrow} title={h.videoTitle} lead={h.videoLead} id="h-video" light />
            <div className="-mt-4 flex flex-col gap-3 sm:flex-row">
              <LinkButton to={path('demo')} variant="accent" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
            </div>
          </div>
          <BrandVideo title={h.videoTitle} playLabel={h.videoPlay} duration={h.videoDuration} />
        </div>
      </Section>

      {/* Challenges */}
      <Section tone="canvas" labelledBy="h-challenges">
        <SectionHead eyebrow={h.challengesEyebrow} title={h.challengesTitle} id="h-challenges" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {h.challenges.map(ch => (
            <li key={ch.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <AlertTriangle className="h-6 w-6 text-accent-600" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-ink">{ch.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{ch.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Solution overview */}
      <Section labelledBy="h-solution">
        <SectionHead eyebrow={h.solutionEyebrow} title={h.solutionTitle} lead={h.solutionLead} id="h-solution" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solutionKeys.map(k => (
            <li key={k}>
              <Link to={path(`solution:${k}`)} className="group flex h-full gap-4 rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 ring-1 ring-brand-100 transition group-hover:bg-white group-hover:ring-accent"><SolutionIcon k={k} className="h-9 w-9" /></span>
                <span>
                  <span className="block font-display text-[17px] font-bold text-ink">{c.solutions[k].name}</span>
                  <span className="mt-1 block text-[14.5px] leading-relaxed text-ink-muted">{c.solutions[k].short}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand">{c.ui.cta.details}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-14 rounded-2xl bg-canvas p-6 sm:p-8">
          <h3 className="font-display text-lg font-bold text-ink">{h.lifecycleTitle}</h3>
          <ol className="mt-5 flex flex-wrap items-center gap-2">
            {h.lifecycle.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-800 ring-1 ring-slate-200">{i + 1}. {s}</span>
                {i < h.lifecycle.length - 1 && <ArrowRight className="h-4 w-4 text-ink-soft" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Product showcase */}
      <Section tone="canvas" labelledBy="h-showcase">
        <SectionHead eyebrow={h.showcaseEyebrow} title={h.showcaseTitle} lead={h.showcaseLead} id="h-showcase" />
        <div role="tablist" aria-label={h.showcaseTitle} className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t, i) => (
            <button key={t.shot} type="button" role="tab" id={`tab-${t.shot}`} aria-selected={tab === i} aria-controls="showcase-panel" tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i)}
              onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; setTab(n); document.getElementById(`tab-${tabs[n].shot}`)?.focus(); } }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${tab === i ? 'bg-brand text-white' : 'bg-white text-ink ring-1 ring-slate-200 hover:ring-brand/40'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="showcase-panel" role="tabpanel" aria-labelledby={`tab-${tabs[tab].shot}`}>
          <ShotFrame key={tabs[tab].shot} id={tabs[tab].shot} caption onOpen={() => lb.openAt(tab)} />
        </div>
        {lb.node}
      </Section>

      {/* Product catalog (PDF) */}
      <CatalogBand placement="home" />

      {/* 3-axis cost */}
      <Section tone="navy" labelledBy="h-cost">
        <SectionHead eyebrow={h.costEyebrow} title={h.costTitle} lead={h.costLead} id="h-cost" light />
        <CostAxes light />
        <div className="mt-10 text-center"><LinkButton to={path('solution:cost')} variant="white" arrow>{c.ui.cta.learnMore}</LinkButton></div>
      </Section>

      {/* Why */}
      <Section labelledBy="h-why">
        <SectionHead eyebrow={h.whyEyebrow} title={h.whyTitle} id="h-why" />
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {h.why.map(w => (
            <li key={w.title} className="flex gap-4">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              <div><h3 className="font-display text-lg font-bold text-ink">{w.title}</h3><p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{w.text}</p></div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Industries */}
      <Section tone="canvas" labelledBy="h-industries">
        <SectionHead eyebrow={c.ui.nav.industries} title={h.industriesTitle} id="h-industries" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industryKeys.map(k => (
            <li key={k}><Link to={path(`industry:${k}`)} className="block h-full rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200 transition hover:ring-brand/40">
              <span className="block font-display text-[17px] font-bold text-ink">{c.industries[k].name}</span>
              <span className="mt-2 block text-[14.5px] leading-relaxed text-ink-muted">{c.industries[k].short}</span>
            </Link></li>
          ))}
          <li><Link to={path('industries')} className="flex h-full items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 p-5 font-semibold text-brand hover:border-brand">{c.ui.nav.allIndustries} →</Link></li>
        </ul>
      </Section>

      {/* Mobile */}
      <Section labelledBy="h-mobile">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-mobile" className="font-display text-3xl font-bold leading-tight text-ink sm:text-[40px]">{h.mobileTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{h.mobileText}</p>
            <div className="mt-8"><LinkButton to={path('solution:construction')} variant="outline" arrow>{c.ui.cta.learnMore}</LinkButton></div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <ShotFrame id="mobileDashboard" sizes="300px" />
            <ShotFrame id="mobileField" sizes="300px" className="mt-10" />
          </div>
        </div>
      </Section>

      {/* Insights */}
      <Section tone="canvas" labelledBy="h-insights">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHead eyebrow={c.ui.nav.insights} title={h.insightsTitle} id="h-insights" />
          <Link to={path('insights')} className="mb-10 font-semibold text-brand hover:underline sm:mb-14">{c.ui.cta.allArticles} →</Link>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">{featuredArticleKeys.map(k => <li key={k}><ArticleCard k={k} /></li>)}</ul>
      </Section>

      <CtaBand />
    </>
  );
}
