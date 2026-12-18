import { useEffect, useRef, useState, type ReactElement } from 'react';
import { isContentLoaded, loadAllContent, loadContent, sectionsFor } from './content';
import { useLocation } from 'react-router-dom';
import { localeOfPath, matchPath, type PageDef } from './i18n/routes';
import { LocaleProvider } from './i18n/context';
import { applyHead, headFor } from './seo/head';
import { track } from './lib/analytics';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileCtaBar } from './components/MobileCtaBar';
import { isPageLoaded, loadPage, pageModule as mod } from './pages/registry';

function PageView({ page }: { page?: PageDef }) {
  if (!page) { const { NotFound } = mod('Company'); return <NotFound />; }
  switch (page.kind) {
    case 'home': { const { Home } = mod('Home'); return <Home />; }
    case 'solutions': { const { SolutionsIndex } = mod('Solutions'); return <SolutionsIndex page={page} />; }
    case 'solution': { const { Solution } = mod('Solutions'); return <Solution page={page} />; }
    case 'industries': { const { IndustriesIndex } = mod('Industries'); return <IndustriesIndex page={page} />; }
    case 'industry': { const { Industry } = mod('Industries'); return <Industry page={page} />; }
    case 'platform': { const { Platform } = mod('Company'); return <Platform page={page} />; }
    case 'about': { const { About } = mod('Company'); return <About page={page} />; }
    case 'consultation': case 'demo': case 'quote': { const { LeadForm } = mod('LeadForm'); return <LeadForm page={page} />; }
    case 'pricing': { const { Pricing } = mod('Pricing'); return <Pricing page={page} />; }
    case 'compare': { const { Compare } = mod('Compare'); return <Compare page={page} />; }
    case 'resources': { const { Resources } = mod('Resources'); return <Resources page={page} />; }
    case 'security': { const { Security } = mod('Technology'); return <Security page={page} />; }
    case 'architecture': { const { Architecture } = mod('Technology'); return <Architecture page={page} />; }
    case 'agents': { const { Agents } = mod('Agents'); return <Agents page={page} />; }
    case 'agent': { const { AgentDetail } = mod('Agents'); return <AgentDetail page={page} />; }
    case 'thanks': { const { Thanks } = mod('Thanks'); return <Thanks />; }
    case 'insights': { const { InsightsIndex } = mod('Insights'); return <InsightsIndex page={page} />; }
    case 'article': { const { Article } = mod('Insights'); return <Article page={page} />; }
    case 'privacy': { const { Privacy } = mod('Company'); return <Privacy page={page} />; }
  }
}

export function App() {
  const { pathname } = useLocation();
  const m = matchPath(pathname);
  const locale = m?.locale ?? localeOfPath(pathname);
  const first = useRef(true);
  // Texts are loaded per language and per page (content/split.ts). While a page's texts load, the previous page stays on
  // screen; once the first page is interactive, the rest of the language loads on idle so later navigation does not wait.
  const [, setLoaded] = useState(0);
  const secs = sectionsFor(m?.page.kind);
  const ready = isContentLoaded(locale, secs) && isPageLoaded(m?.page.kind);
  const last = useRef<ReactElement | null>(null);
  useEffect(() => {
    if (!ready) void Promise.all([loadContent(locale, secs), loadPage(m?.page.kind)]).then(() => setLoaded(n => n + 1));
  }, [locale, ready, pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const idle = (f: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 2000));
    const start = () => idle(() => void loadAllContent(locale).catch(() => { /* loaded again on navigation */ }));
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  }, [locale]);

  useEffect(() => {
    if (!ready) return;
    if (first.current) first.current = false;
    else { applyHead(headFor(pathname)); window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }
    track('page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title, language: locale });
    if (m?.page.kind === 'solution') track('view_solution', { solution: m.page.param, language: locale });
  }, [pathname, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return last.current;
  const isForm = m?.page.kind === 'consultation' || m?.page.kind === 'demo' || m?.page.kind === 'quote';
  return (last.current = (
    <LocaleProvider locale={locale} pathname={pathname}>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageView page={m?.page} />
      </main>
      <Footer />
      <MobileCtaBar hidden={isForm} />
    </LocaleProvider>
  ));
}
