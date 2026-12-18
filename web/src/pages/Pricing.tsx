import { Link } from 'react-router-dom';
import { Ban, Check, Clock, Database, GraduationCap, Infinity as InfinityIcon, LifeBuoy, Server, Wrench } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { track } from '../lib/analytics';
import { packageKeys, type PackageKey, type ScopeNote } from '../content/pricing-keys';
import { PageHero } from '../components/PageHero';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
import { PackageQuiz } from '../components/PackageQuiz';
import { CallbackForm } from '../components/CallbackForm';

const modelIcons = [Server, InfinityIcon, Ban, Database, Wrench, LifeBuoy];
const costIcons = [InfinityIcon, Server, Wrench, GraduationCap, LifeBuoy];

function NoteBadge({ note, label }: { note: ScopeNote; label: string }) {
  const cls = note === 'roadmap' ? 'bg-slate-100 text-slate-700 ring-slate-500/20' : 'bg-brand-50 text-brand-800 ring-brand/20';
  return <span className={`ml-1.5 inline-flex shrink-0 items-center rounded-full px-2 py-0.5 align-middle text-[11.5px] font-semibold ring-1 ring-inset ${cls}`}>{label}</span>;
}

export function Pricing({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pricing;
  const quoteUrl = (k?: PackageKey) => `${path('quote')}${k ? `?package=${k}` : ''}`;
  const consultUrl = `${path('consultation')}?source=pricing`;
  const demoUrl = `${path('demo')}?source=pricing`;

  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}>
        <ul className="mt-6 flex flex-wrap gap-2">
          {p.heroPoints.map(h => (
            <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[14px] font-medium text-ink ring-1 ring-slate-200">
              <Check className="h-4 w-4 text-brand" aria-hidden="true" />{h}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={quoteUrl()} variant="accent" size="lg" event="click_quote" arrow>{p.ctaQuote}</LinkButton>
          <LinkButton to={demoUrl} variant="outline" size="lg" event="click_demo">{p.ctaDemo}</LinkButton>
        </div>
      </PageHero>

      <Section tone="canvas" labelledBy="h-packages" id="packages">
        <SectionHead eyebrow={p.packagesEyebrow} title={p.packagesTitle} lead={p.packagesLead} id="h-packages" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {packageKeys.map(k => {
            const pk = p.packages[k];
            const rec = !!pk.recommended;
            return (
              <article key={k} data-testid={`package-${k}`} aria-labelledby={`pk-${k}`}
                className={`relative flex flex-col rounded-2xl bg-white p-6 shadow-card ${rec ? 'ring-2 ring-brand xl:-mt-3 xl:pb-9' : 'ring-1 ring-slate-200'}`}>
                {rec && <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-navy">{p.recommended}</span>}
                <h3 id={`pk-${k}`} className="font-display text-ink">
                  <span className="block text-[13px] font-bold uppercase tracking-[0.16em] text-ink-soft">ConBase</span>
                  <span className="block text-[26px] font-extrabold leading-tight">{pk.name.replace('ConBase ', '')}</span>
                </h3>
                <p className="mt-2 text-[13px] xl:min-h-[2.6em] font-semibold uppercase leading-snug tracking-[0.08em] text-accent-700">{pk.tagline}</p>
                <p className="mt-1 text-[14.5px] xl:min-h-[96px] leading-relaxed text-ink-muted">{pk.audience}</p>
                <p className="mt-4 border-t border-slate-100 pt-4 font-display text-[19px] font-bold text-brand">{p.priceLabel}</p>
                <Link to={quoteUrl(k)} onClick={() => track('click_quote', { package: k, placement: 'pricing_card' })}
                  className={`mt-4 inline-flex h-11 items-center justify-center rounded-lg px-4 text-center text-[14.5px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${rec ? 'bg-accent text-navy hover:bg-accent-600' : 'bg-brand text-white hover:bg-brand-700'}`}>
                  {pk.cta}
                </Link>
                {pk.includesPrev && <p className="mt-6 text-[14px] font-semibold text-ink">{pk.includesPrev}</p>}
                <ul className={`${pk.includesPrev ? 'mt-3' : 'mt-6'} space-y-2.5`}>
                  {pk.items.map(it => (
                    <li key={it.text} className="flex gap-2.5 text-[14.5px] leading-snug text-ink">
                      {it.note === 'roadmap'
                        ? <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        : <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />}
                      <span className={it.note === 'roadmap' ? 'text-ink-muted' : ''}>{it.text}{it.note && it.note !== 'live' && <NoteBadge note={it.note} label={p.scopeNotes[it.note]} />}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
        <div className="mt-8 space-y-2 text-[14px] leading-relaxed text-ink-muted">
          <p>{p.scopeLegend}</p>
          <p>{p.addonsNote}</p>
        </div>
      </Section>

      <Section labelledBy="h-quiz" id="quiz">
        <SectionHead eyebrow={p.quiz.eyebrow} title={p.quiz.title} lead={p.quiz.lead} id="h-quiz" />
        <PackageQuiz />
      </Section>

      <Section tone="canvas" labelledBy="h-compare">
        <SectionHead eyebrow={p.compareEyebrow} title={p.compareTitle} id="h-compare" />
        <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200">
          <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]">
            <caption className="sr-only">{p.compareTitle}</caption>
            <thead>
              <tr className="bg-navy text-white">
                <th scope="col" className="sticky left-0 bg-navy px-4 py-3.5 font-semibold">{p.compareCriterion}</th>
                {packageKeys.map(k => (
                  <th key={k} scope="col" className={`px-4 py-3.5 font-semibold ${p.packages[k].recommended ? 'bg-brand' : ''}`}>{p.packages[k].name.replace('ConBase ', '')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.compare.map((row, i) => (
                <tr key={row[0]} className={i % 2 ? 'bg-canvas' : 'bg-white'}>
                  <th scope="row" className={`sticky left-0 px-4 py-3 font-semibold text-ink ${i % 2 ? 'bg-canvas' : 'bg-white'}`}>{row[0]}</th>
                  {row.slice(1).map((cell, j) => (
                    <td key={j} className={`px-4 py-3 text-ink-muted ${p.packages[packageKeys[j]].recommended ? 'bg-brand-50/60 font-medium text-ink' : ''}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[14px] text-ink-muted">{p.compareNote}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={quoteUrl()} variant="primary" event="click_quote">{p.ctaQuote}</LinkButton>
          <LinkButton to={consultUrl} variant="outline" event="click_consultation">{p.ctaExpert}</LinkButton>
        </div>
      </Section>

      <Section labelledBy="h-model">
        <SectionHead eyebrow={p.modelEyebrow} title={p.modelTitle} lead={p.modelLead} id="h-model" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.model.map((m, i) => {
            const Icon = modelIcons[i] ?? Check;
            return (
              <li key={m.title} className="rounded-2xl bg-canvas p-6 ring-1 ring-slate-200">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50"><Icon className="h-6 w-6 text-brand" aria-hidden="true" /></span>
                <h3 className="mt-4 font-display text-[17px] font-bold text-ink">{m.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{m.text}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 rounded-xl bg-canvas p-4 text-[14.5px] leading-relaxed text-ink ring-1 ring-slate-200">{p.modelNote}</p>
      </Section>

      <Section tone="canvas" labelledBy="h-cost">
        <SectionHead eyebrow={p.costEyebrow} title={p.costTitle} lead={p.costLead} id="h-cost" />
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {p.cost.map((g, i) => {
            const Icon = costIcons[i] ?? Check;
            return (
              <li key={g.code} className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-200">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy font-display text-[16px] font-bold text-white" aria-hidden="true">{g.code}</span>
                  <Icon className="h-5 w-5 text-accent-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-[16.5px] font-bold leading-snug text-ink"><span className="sr-only">{g.code}. </span>{g.title}</h3>
                {locale === 'vi' && <p className="mt-0.5 text-[12.5px] italic text-ink-soft" lang="en">{g.en}</p>}
                <ul className="mt-3 space-y-1.5">
                  {g.items.map(it => <li key={it} className="flex gap-2 text-[14px] leading-snug text-ink-muted"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />{it}</li>)}
                </ul>
              </li>
            );
          })}
        </ol>
        <ul className="mt-6 space-y-2">
          {p.costNotes.map(n => <li key={n} className="flex gap-2 text-[14.5px] leading-relaxed text-ink"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />{n}</li>)}
        </ul>
      </Section>

      <Section labelledBy="h-pricing-faq">
        <SectionHead title={p.faqTitle} id="h-pricing-faq" />
        <dl className="grid gap-4 lg:grid-cols-2">
          {p.faq.map(f => (
            <div key={f.q} className="rounded-2xl bg-canvas p-6 ring-1 ring-slate-200">
              <dt className="font-display text-[17px] font-bold text-ink">{f.q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="relative overflow-hidden bg-brand py-16 text-white sm:py-20" aria-labelledby="h-pricing-final">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(255,138,0,0.25),transparent_45%)]" aria-hidden="true" />
        <Container className="relative text-center">
          <h2 id="h-pricing-final" className="mx-auto max-w-3xl font-display text-3xl font-bold uppercase leading-tight sm:text-[36px]">{p.finalTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">{p.finalText}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <LinkButton to={consultUrl} variant="accent" size="lg" event="click_consultation" arrow className="uppercase">{p.finalCta}</LinkButton>
            <LinkButton to={quoteUrl()} variant="white" size="lg" event="click_quote">{p.ctaQuote}</LinkButton>
            <LinkButton to={demoUrl} variant="white" size="lg" event="click_demo">{p.ctaDemo}</LinkButton>
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-[14px] text-white/75">{p.finalNote}</p>
          <div className="mx-auto mt-10 max-w-3xl text-left"><CallbackForm placement="pricing" /></div>
        </Container>
      </section>
    </>
  );
}
