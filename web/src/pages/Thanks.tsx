import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { solutionKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { Container, LinkButton } from '../components/ui';
import { Link } from 'react-router-dom';
import { LEAD_CODE_KEY, LEAD_TYPE_KEY } from './LeadForm';

export function Thanks() {
  const { c, path } = useLocale();
  const t = c.pages.thanks;
  const [code, setCode] = useState<string | null>(null);
  const [quote, setQuote] = useState(false);
  useEffect(() => { try { setCode(sessionStorage.getItem(LEAD_CODE_KEY)); setQuote(sessionStorage.getItem(LEAD_TYPE_KEY) === 'QUOTE'); } catch { /* ignore */ } }, []);
  return (
    <section className="bg-gradient-to-b from-brand-50 to-white py-20">
      <Container className="max-w-3xl text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" aria-hidden="true" />
        <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight text-ink sm:text-[40px]">{quote ? c.pricing.quote.thanksTitle : t.title}</h1>
        <p className="mt-4 text-lg text-ink-muted" data-testid="thanks-text">{quote ? c.pricing.quote.thanksText : t.text}</p>
        {code && <p className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-[15px] text-ink ring-1 ring-slate-200">{t.code}: <strong className="font-mono text-brand" data-testid="lead-code">{code}</strong></p>}
        <p className="mt-4 text-sm text-ink-soft">{t.emailNote}</p>
        <div className="mt-10">
          <h2 className="font-display text-lg font-bold text-ink">{t.next}</h2>
          <div className="mt-4"><LinkButton to={path('demo')} variant="primary" event="click_demo">{t.demoCta}</LinkButton></div>
          <p className="mt-8 text-[15px] text-ink-muted">{t.explore}</p>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {solutionKeys.map(k => <li key={k}><Link to={path(`solution:${k}`)} className="inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand ring-1 ring-slate-200 hover:ring-brand">{c.solutions[k].name}</Link></li>)}
          </ul>
        </div>
      </Container>
    </section>
  );
}
