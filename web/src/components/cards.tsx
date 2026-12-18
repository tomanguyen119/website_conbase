import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ArticleKey, SolutionKey } from '../i18n/routes';
import { formatDate, useLocale } from '../i18n/context';
import { shotSize, shotSrc, shotSrcSet } from '../content/shots';
import { SolutionIcon } from './icons';

/** Cards used on several pages (home, solutions, industries, knowledge centre); kept here so a page does not pull another page's code. */
export function SolutionCard({ k }: { k: SolutionKey }) {
  const { c, path } = useLocale();
  const s = c.solutions[k];
  return (
    <Link to={path(`solution:${k}`)} className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand/40">
      <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 ring-1 ring-brand-100 transition group-hover:bg-white group-hover:ring-accent"><SolutionIcon k={k} className="h-9 w-9" /></span>
      <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-accent-700">{s.product}</span>
      <span className="mt-1 font-display text-xl font-bold text-ink">{s.name}</span>
      <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{s.short}</span>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">{c.ui.cta.details}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
    </Link>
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
