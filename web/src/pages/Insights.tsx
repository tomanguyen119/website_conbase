import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, UserRound } from 'lucide-react';
import { articleKeys, type ArticleKey, type PageDef } from '../i18n/routes';
import { formatDate, useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { shotSize, shotSrc, shotSrcSet } from '../content/shots';
import type { ArticleBlock } from '../content/types';
import { useArticleBody } from '../content/articles';
import figureSizes from '../content/article-figures.json';
import { figureImagePath } from '../components/diagrams/types';
import { Container, Section, SectionHead } from '../components/ui';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHero } from '../components/PageHero';
import { ShotFrame } from '../components/Shot';
import { CtaBand } from '../components/CtaBand';
import { SolutionCard } from './Solutions';
import { LinkButton } from '../components/ui';
import type { SolutionKey } from '../i18n/routes';

/** Contextual CTA after the article body: links to the article's first ConBase module. */
function ArticleCta({ module, articleKey }: { module: SolutionKey; articleKey: string }) {
  const { c, path } = useLocale();
  const t = c.ui.articleCta;
  return (
    <aside className="mt-12 rounded-2xl bg-navy p-6 text-white sm:p-8" data-testid="article-cta" aria-label={t.eyebrow}>
      <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">{t.eyebrow}</p>
      <p className="mt-2 font-display text-xl font-bold leading-snug">{t.text.replace('{module}', c.solutions[module].name)}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <LinkButton to={path(`solution:${module}`)} variant="accent" event="click_article_cta" arrow>{t.module}</LinkButton>
        <LinkButton to={`${path('demo')}?source=article&article=${encodeURIComponent(articleKey)}`} variant="white" event="click_demo">{t.demo}</LinkButton>
        <LinkButton to={path('quote')} variant="white" event="click_quote">{t.quote}</LinkButton>
      </div>
    </aside>
  );
}

export function ArticleCard({ k }: { k: ArticleKey }) {
  const { c, locale, path } = useLocale();
  const a = c.articles[k];
  const { width, height } = shotSize(a.cover);
  return (
    <Link to={path(`article:${k}`)} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200 transition hover:ring-brand/40">
      <img src={shotSrc(a.cover, true)} srcSet={shotSrcSet(a.cover)} sizes="(min-width: 768px) 400px, 100vw" width={width} height={height} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover object-left-top" />
      <div className="flex flex-1 flex-col p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent-700">{a.category}</span>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-ink group-hover:text-brand">{a.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{a.description}</p>
        <p className="mt-4 text-[13px] text-ink-soft">{formatDate(a.published, locale)} · {a.readingMinutes} {c.ui.article.minutes}</p>
      </div>
    </Link>
  );
}

const PAGE_SIZE = 12;

export function InsightsIndex({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const p = c.pages.insights;
  const u = c.ui.article;
  const [cat, setCat] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE_SIZE);
  const focusFrom = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const list = articleKeys.filter(k => !cat || c.articles[k].category === cat);
  const pick = (x: string | null) => { setCat(x); setShown(PAGE_SIZE); };
  // After "show more", move focus to the first newly revealed card so keyboard and screen-reader users continue from there.
  useEffect(() => {
    if (focusFrom.current === null) return;
    listRef.current?.querySelectorAll<HTMLAnchorElement>('li > a')[focusFrom.current]?.focus();
    focusFrom.current = null;
  }, [shown]);
  const more = () => { focusFrom.current = shown; setShown(n => n + PAGE_SIZE); };
  const count = (x: string) => articleKeys.filter(k => c.articles[k].category === x).length;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead} />
      <Section tone="canvas" className="!pt-12">
        <div className="mb-8" role="group" aria-label={c.ui.article.categories}>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={cat === null} onClick={() => pick(null)} className={`rounded-full px-4 py-2 text-sm font-semibold ${cat === null ? 'bg-brand text-white' : 'bg-white text-ink ring-1 ring-slate-200'}`}>{c.ui.cta.allArticles} ({articleKeys.length})</button>
            {p.categories.map(x => (
              <button key={x} type="button" aria-pressed={cat === x} disabled={count(x) === 0} onClick={() => pick(x)}
                className={`rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${cat === x ? 'bg-brand text-white' : 'bg-white text-ink ring-1 ring-slate-200'}`}>{x} ({count(x)})</button>
            ))}
          </div>
        </div>
        {/* Every card stays in the prerendered HTML (crawlable links); cards past the limit are only hidden. */}
        <ul ref={listRef} id="article-list" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{list.map((k, i) => <li key={k} hidden={i >= shown}><ArticleCard k={k} /></li>)}</ul>
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-sm text-ink-muted" aria-live="polite" data-testid="article-count">{u.showing.replace('{n}', String(Math.min(shown, list.length))).replace('{total}', String(list.length))}</p>
          {shown < list.length && (
            <button type="button" onClick={more} aria-controls="article-list" data-testid="article-more"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand ring-1 ring-slate-300 transition hover:ring-brand">{u.more} ({Math.min(PAGE_SIZE, list.length - shown)})</button>
          )}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

function Figure({ b, articleKey, locale }: { b: ArticleBlock; articleKey: string; locale: string }) {
  const f = b.figure!;
  const src = figureImagePath(articleKey, f.id, locale);
  const [w, h] = (figureSizes as Record<string, number[]>)[src] ?? [1760, 990];
  return (
    <figure className="my-10">
      <img src={src} srcSet={`${figureImagePath(articleKey, f.id, locale, true)} 880w, ${src} 1760w`} sizes="(min-width: 860px) 800px, 100vw"
        width={w} height={h} alt={f.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl ring-1 ring-slate-200" />
      <figcaption className="mt-3 text-center text-[14px] leading-relaxed text-ink-muted">{f.caption}</figcaption>
    </figure>
  );
}

function Block({ b, articleKey, locale }: { b: ArticleBlock; articleKey: string; locale: string }) {
  switch (b.type) {
    case 'figure': return b.figure ? <Figure b={b} articleKey={articleKey} locale={locale} /> : null;
    case 'h2': return <h2 className="mt-12 font-display text-2xl font-bold text-ink sm:text-[28px]">{b.text}</h2>;
    case 'h3': return <h3 className="mt-8 font-display text-xl font-bold text-ink">{b.text}</h3>;
    case 'ul': return <ul className="mt-5 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink marker:text-brand">{b.items?.map(i => <li key={i}>{i}</li>)}</ul>;
    case 'ol': return <ol className="mt-5 list-decimal space-y-2 pl-6 text-[17px] leading-relaxed text-ink marker:font-semibold marker:text-brand">{b.items?.map(i => <li key={i}>{i}</li>)}</ol>;
    case 'quote': return <blockquote className="mt-10 border-l-4 border-accent bg-canvas px-6 py-5 font-display text-xl font-semibold leading-relaxed text-brand-800">{b.text}</blockquote>;
    default: return <p className="mt-5 text-[17px] leading-[1.75] text-ink">{b.text}</p>;
  }
}

export function Article({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const a = c.articles[page.param as ArticleKey];
  const body = useArticleBody(a.key, locale);
  const u = c.ui.article;
  return (
    <>
      <article>
        <header className="bg-gradient-to-b from-brand-50 to-white pb-10 pt-8 sm:pt-10">
          <Container className="max-w-[860px]">
            <Breadcrumbs trail={trailFor(page, locale)} label={c.ui.breadcrumbHome} />
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-700">{a.category}</p>
            <h1 className="mt-3 font-display text-[30px] font-extrabold leading-[1.18] tracking-tight text-ink sm:text-[42px]">{a.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{a.description}</p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
              <li className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{u.by}: </span>{a.author}</li>
              <li className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{u.published}: </span><time dateTime={a.published}>{formatDate(a.published, locale)}</time></li>
              {a.updated && <li>{u.updated}: <time dateTime={a.updated}>{formatDate(a.updated, locale)}</time></li>}
              <li className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" />{a.readingMinutes} {u.minutes}</li>
            </ul>
          </Container>
        </header>
        <Container className="max-w-[860px] pb-16">
          <ShotFrame id={a.cover} priority caption sizes="(min-width: 860px) 800px, 100vw" />
          {body
            ? <div className="mt-6">{body.body.map((b, i) => <Block key={i} b={b} articleKey={a.key} locale={locale} />)}</div>
            : <div className="mt-10 space-y-4" aria-busy="true">{[0, 1, 2, 3].map(i => <div key={i} className="h-4 animate-pulse rounded bg-slate-200" />)}</div>}
          {a.modules[0] && <ArticleCta module={a.modules[0]} articleKey={a.key} />}
          {body && body.faq.length > 0 && (
            <section aria-labelledby="h-faq" className="mt-14">
              <h2 id="h-faq" className="font-display text-2xl font-bold text-ink sm:text-[28px]">{u.faq}</h2>
              <dl className="mt-6 divide-y divide-slate-200 rounded-2xl bg-canvas px-6 ring-1 ring-slate-200">
                {body.faq.map(f => (
                  <div key={f.q} className="py-5">
                    <dt className="font-display text-lg font-semibold text-ink">{f.q}</dt>
                    <dd className="mt-2 text-[16px] leading-relaxed text-ink-muted">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </Container>
      </article>
      <Section tone="canvas" labelledBy="h-modules">
        <SectionHead title={u.modules} id="h-modules" />
        <ul className="grid gap-6 md:grid-cols-3">{a.modules.map(k => <li key={k}><SolutionCard k={k} /></li>)}</ul>
      </Section>
      <Section labelledBy="h-related">
        <SectionHead title={u.related} id="h-related" />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{a.related.filter(k => k in c.articles).slice(0, 3).map(k => <li key={k}><ArticleCard k={k} /></li>)}</ul>
      </Section>
      <CtaBand />
    </>
  );
}
