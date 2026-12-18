import { useEffect, useRef, useState } from 'react';
import { isContentLoaded, loadContent } from './content';
import { useLocation } from 'react-router-dom';
import { localeOfPath, matchPath, type PageDef } from './i18n/routes';
import { LocaleProvider } from './i18n/context';
import { applyHead, headFor } from './seo/head';
import { track } from './lib/analytics';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileCtaBar } from './components/MobileCtaBar';
import { Home } from './pages/Home';
import { Solution, SolutionsIndex } from './pages/Solutions';
import { IndustriesIndex, Industry } from './pages/Industries';
import { Article, InsightsIndex } from './pages/Insights';
import { About, NotFound, Platform, Privacy } from './pages/Company';
import { LeadForm } from './pages/LeadForm';
import { Thanks } from './pages/Thanks';
import { Pricing } from './pages/Pricing';
import { Compare } from './pages/Compare';
import { Resources } from './pages/Resources';
import { Architecture, Security } from './pages/Technology';
import { AgentDetail, Agents } from './pages/Agents';

function PageView({ page }: { page?: PageDef }) {
  if (!page) return <NotFound />;
  switch (page.kind) {
    case 'home': return <Home />;
    case 'solutions': return <SolutionsIndex page={page} />;
    case 'solution': return <Solution page={page} />;
    case 'industries': return <IndustriesIndex page={page} />;
    case 'industry': return <Industry page={page} />;
    case 'platform': return <Platform page={page} />;
    case 'about': return <About page={page} />;
    case 'consultation': case 'demo': case 'quote': return <LeadForm page={page} />;
    case 'pricing': return <Pricing page={page} />;
    case 'compare': return <Compare page={page} />;
    case 'resources': return <Resources page={page} />;
    case 'security': return <Security page={page} />;
    case 'architecture': return <Architecture page={page} />;
    case 'agents': return <Agents page={page} />;
    case 'agent': return <AgentDetail page={page} />;
    case 'thanks': return <Thanks />;
    case 'insights': return <InsightsIndex page={page} />;
    case 'article': return <Article page={page} />;
    case 'privacy': return <Privacy page={page} />;
  }
}

export function App() {
  const { pathname } = useLocation();
  const m = matchPath(pathname);
  const locale = m?.locale ?? localeOfPath(pathname);
  const first = useRef(true);
  // Texts are loaded per language; a switch to a language not loaded yet waits for its chunk (normally already cached).
  const [, setLoaded] = useState(0);
  const ready = isContentLoaded(locale);
  useEffect(() => { if (!ready) void loadContent(locale).then(() => setLoaded(n => n + 1)); }, [locale, ready]);

  useEffect(() => {
    if (!ready) return;
    if (first.current) first.current = false;
    else { applyHead(headFor(pathname)); window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }
    track('page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title, language: locale });
    if (m?.page.kind === 'solution') track('view_solution', { solution: m.page.param, language: locale });
  }, [pathname, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null;
  const isForm = m?.page.kind === 'consultation' || m?.page.kind === 'demo' || m?.page.kind === 'quote';
  return (
    <LocaleProvider locale={locale} pathname={pathname}>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageView page={m?.page} />
      </main>
      <Footer />
      <MobileCtaBar hidden={isForm} />
    </LocaleProvider>
  );
}
