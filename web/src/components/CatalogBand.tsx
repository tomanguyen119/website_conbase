import { BookOpen, Download } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { track } from '../lib/analytics';
import { Section } from './ui';

/** The ConBase product catalog (PDF, 24 pages, VI and EN) – open to everyone, no form. */
export const catalogPdf = (locale: 'vi' | 'en') => `/resources/conbase-catalog-${locale}.pdf`;

export function CatalogBand({ placement, tone = 'white' }: { placement: string; tone?: 'white' | 'canvas' }) {
  const { c, locale } = useLocale();
  const t = c.ui.catalog;
  const other = locale === 'vi' ? 'en' : 'vi';
  const id = `h-catalog-${placement}`;
  return (
    <Section tone={tone} labelledBy={id}>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]" data-testid={`catalog-${placement}`}>
        <a href={catalogPdf(locale)} target="_blank" rel="noopener" onClick={() => track('view_catalog', { locale, placement })}
          className="group mx-auto block w-full max-w-[200px] sm:max-w-[300px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent" aria-hidden="true" tabIndex={-1}>
          <img src={`/images/catalog/conbase-catalog-cover-${locale}.webp`} alt="" width={640} height={906} loading="lazy" decoding="async"
            className="w-full rotate-[-2deg] rounded-lg shadow-2xl ring-1 ring-slate-200 transition group-hover:rotate-0 group-hover:scale-[1.02]" />
        </a>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-wider text-accent-700">{t.eyebrow}</p>
          <h2 id={id} className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t.title}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t.lead}</p>
          <ul className="mt-6 grid max-w-2xl gap-2 text-[15px] text-ink sm:grid-cols-2">
            {t.points.map(p => <li key={p} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />{p}</li>)}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={catalogPdf(locale)} target="_blank" rel="noopener" onClick={() => track('view_catalog', { locale, placement })} data-testid="catalog-view"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-[15.5px] font-semibold text-navy hover:bg-accent-600">
              <BookOpen className="h-5 w-5" aria-hidden="true" />{t.view}
            </a>
            <a href={catalogPdf(locale)} download onClick={() => track('download_catalog', { locale, placement })} data-testid="catalog-download"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 text-[15.5px] font-semibold text-ink hover:border-brand hover:text-brand">
              <Download className="h-5 w-5" aria-hidden="true" />{t.download}
            </a>
          </div>
          <p className="mt-4 text-[14px] text-ink-muted">
            <a href={catalogPdf(other)} target="_blank" rel="noopener" hrefLang={other} onClick={() => track('view_catalog', { locale: other, placement })} className="font-semibold text-brand underline">{t.other}</a>
          </p>
        </div>
      </div>
    </Section>
  );
}
