import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Globe, Mail, Menu, Phone, X } from 'lucide-react';
import { agentKeys, industryKeys, solutionKeys, alternatePath, matchPath } from '../i18n/routes';
import { agentCard } from '../content/agentCard';
import { agentIcons } from './agentIcons';
import { useLocale } from '../i18n/context';
import { loadContent, sectionsFor } from '../content';
import { site, telHref } from '../config/site';
import { track } from '../lib/analytics';
import { Logo } from './Logo';
import { LinkButton } from './ui';
import { SolutionIcon } from './icons';

type Menu = 'solutions' | 'industries' | null;

export function Header() {
  const { c, locale, path } = useLocale();
  const { pathname } = useLocation();
  const [open, setOpen] = useState<Menu>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const other = locale === 'vi' ? 'en' : 'vi';

  useEffect(() => { setOpen(null); setMobile(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); } };
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, []);
  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);

  const navLink = 'whitespace-nowrap rounded-md px-2 py-2 text-[15px] font-medium text-ink hover:text-brand';
  const toggle = (m: Menu) => setOpen(o => (o === m ? null : m));
  const trigger = (m: Exclude<Menu, null>, label: string) => (
    <button type="button" aria-expanded={open === m} aria-controls={`menu-${m}`} onClick={() => toggle(m)}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-2 text-[15px] font-medium transition-colors hover:text-brand ${open === m ? 'text-brand' : 'text-ink'}`}>
      {label}<ChevronDown className={`h-4 w-4 transition-transform ${open === m ? 'rotate-180' : ''}`} aria-hidden="true" />
    </button>
  );
  // Warm the other language's texts for this page before the click (normally already loaded on idle).
  const preloadOther = () => void loadContent(other, sectionsFor(matchPath(pathname)?.page.kind)).catch(() => {});
  const langLink = (
    <Link to={alternatePath(pathname, other)} hrefLang={other} title={c.ui.switchLabel}
      onClick={() => track('switch_language', { to: other })}
      onMouseEnter={preloadOther} onFocus={preloadOther} onTouchStart={preloadOther}
      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-ink-muted hover:text-brand">
      <Globe className="h-4 w-4" aria-hidden="true" />{other.toUpperCase()}<span className="sr-only" lang={other}> – {c.ui.switchTo}</span>
    </Link>
  );

  return (
    <header className={`sticky top-0 z-50 border-b transition-shadow ${mobile ? 'bg-white' : 'bg-white/95 backdrop-blur'} ${scrolled ? 'border-slate-200 shadow-sm' : 'border-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow">{c.ui.skip}</a>
      <div className="mx-auto flex h-[68px] max-w-site items-center justify-between gap-4 px-5 sm:px-8">
        <Link to={path('home')} className="shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          <Logo height={42} />
        </Link>

        <nav ref={navRef} aria-label={c.ui.nav.main} className="relative hidden xl:block">
          <ul className="flex items-center gap-1">
            <li><Link to={path('home')} className={navLink}>{c.ui.nav.home}</Link></li>
            <li><Link to={path('platform')} className={navLink}>{c.ui.nav.product}</Link></li>
            <li>{trigger('solutions', c.ui.nav.solutions)}</li>
            <li>{trigger('industries', c.ui.nav.industries)}</li>
            <li>
              <Link to={path('pricing')} onClick={() => track('click_pricing', { placement: 'header' })} aria-current={pathname === path('pricing') ? 'page' : undefined}
                className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-[15px] font-semibold text-brand hover:text-brand-700">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />{c.ui.nav.pricing}
              </Link>
            </li>
            <li><Link to={path('insights')} className={navLink}>{c.ui.nav.insights}</Link></li>
            <li><Link to={path('about')} className={navLink}>{c.ui.nav.about}</Link></li>
          </ul>

          {open === 'solutions' && (
            <div id="menu-solutions" className="fixed left-1/2 top-[68px] mt-2 grid max-h-[calc(100vh-84px)] w-[min(1176px,calc(100vw-64px))] -translate-x-1/2 grid-cols-[3fr_2fr] gap-5 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
              <div>
                <p className="flex items-center justify-between px-3 pb-1.5">
                  <Link to={path('solutions')} className="text-xs font-bold uppercase tracking-wider text-ink-soft hover:text-brand">{c.ui.nav.solutions}</Link>
                  <Link to={path('solutions')} className="text-[13px] font-semibold text-brand hover:underline">{c.ui.nav.allSolutions} →</Link>
                </p>
                <ul className="grid grid-cols-3 gap-0.5">
                  {solutionKeys.map(k => (
                    <li key={k}>
                      <Link to={path(`solution:${k}`)} className="flex items-center gap-2.5 rounded-lg p-2.5 hover:bg-canvas">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50"><SolutionIcon k={k} className="h-6 w-6" /></span>
                        <span className="min-w-0"><span className="block text-[14px] font-semibold leading-snug text-ink">{c.solutions[k].name}</span>
                          <span className="line-clamp-1 block text-[12.5px] text-ink-muted">{c.solutions[k].product}</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-canvas p-3" data-testid="menu-agents">
                <p className="flex items-center justify-between px-2 pb-1.5">
                  <Link to={path('ai-agents')} className="text-xs font-bold uppercase tracking-wider text-ink-soft hover:text-brand">{c.agents.eyebrow}</Link>
                  <Link to={path('ai-agents')} className="text-[13px] font-semibold text-brand hover:underline">{c.agents.detailLabels.allAgents} →</Link>
                </p>
                <ul className="grid grid-cols-2 gap-0.5">
                  {agentKeys.map(k => { const ag = agentCard(c, k); const I = agentIcons[ag.icon]; return (
                    <li key={k}><Link to={path(`agent:${k}`)} title={ag.name} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13.5px] font-medium text-ink hover:bg-white"><I className="h-5 w-5 shrink-0" aria-hidden="true" /><span className="line-clamp-1">{ag.name}</span></Link></li>
                  ); })}
                </ul>
              </div>
            </div>
          )}
          {open === 'industries' && (
            <div id="menu-industries" className="absolute left-1/2 top-full mt-3 w-[340px] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
              <ul>
                {industryKeys.map(k => <li key={k}><Link to={path(`industry:${k}`)} className="block rounded-lg px-3 py-2.5 text-[14.5px] font-medium text-ink hover:bg-canvas">{c.industries[k].name}</Link></li>)}
                <li><Link to={path('industries')} className="block rounded-lg px-3 py-2.5 text-[14.5px] font-semibold text-brand hover:bg-canvas">{c.ui.nav.allIndustries} →</Link></li>
              </ul>
            </div>
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          {langLink}
          {site.appUrl && <a href={site.appUrl} className="px-2 text-sm font-medium text-ink-muted hover:text-brand" rel="noopener">{c.ui.nav.signIn}</a>}
          {site.contact.phone && (
            <a href={telHref(site.contact.phone)} onClick={() => track('click_phone', { placement: 'header' })} data-testid="header-phone"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-[14.5px] font-bold text-brand hover:bg-brand-50">
              <Phone className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{c.ui.mobileBar.call}: </span>{site.contact.phone}
            </a>
          )}
          <LinkButton to={path('demo')} variant="outline" size="sm" event="click_demo" className="hidden whitespace-nowrap 2xl:inline-flex">{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('consultation')} variant="accent" size="sm" event="click_consultation" className="whitespace-nowrap">{c.ui.cta.consult}</LinkButton>
        </div>

        <div className="flex items-center gap-1 xl:hidden">
          {langLink}
          <LinkButton to={path('consultation')} variant="accent" size="sm" event="click_consultation" className="ml-1 hidden whitespace-nowrap md:inline-flex">{c.ui.cta.consult}</LinkButton>
          <button type="button" onClick={() => setMobile(m => !m)} aria-expanded={mobile} aria-controls="mobile-menu" aria-label={mobile ? c.ui.nav.close : c.ui.nav.menu} className="rounded-md p-2 text-ink">
            {mobile ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobile && (
        <nav id="mobile-menu" aria-label={c.ui.nav.main} className="fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto border-t border-slate-200 bg-white px-5 pb-28 pt-4 xl:hidden">
          <ul className="grid grid-cols-2 gap-0.5 border-b border-slate-200 pb-4">
            <li><Link to={path('home')} className="block rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink">{c.ui.nav.home}</Link></li>
            <li><Link to={path('platform')} className="block rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink">{c.ui.nav.product}</Link></li>
            <li><Link to={path('pricing')} className="flex items-center gap-1.5 rounded-lg px-2 py-2.5 text-[15px] font-semibold text-brand"><span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />{c.ui.nav.pricing}</Link></li>
            <li><Link to={path('insights')} className="block rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink">{c.ui.nav.insights}</Link></li>
            <li><Link to={path('about')} className="block rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink">{c.ui.nav.about}</Link></li>
          </ul>
          <p className="px-2 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-ink-soft">{c.ui.nav.solutions}</p>
          <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            {solutionKeys.map(k => <li key={k}><Link to={path(`solution:${k}`)} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50"><SolutionIcon k={k} className="h-6 w-6" /></span>{c.solutions[k].name}</Link></li>)}
          </ul>
          <details className="mt-3 rounded-lg bg-canvas px-2 py-1" data-testid="mobile-menu-agents">
            <summary className="cursor-pointer py-2 text-[15px] font-semibold text-ink">{c.agents.eyebrow} ({agentKeys.length})</summary>
            <ul className="pb-2">
              {agentKeys.map(k => { const ag = agentCard(c, k); const I = agentIcons[ag.icon]; return (
                <li key={k}><Link to={path(`agent:${k}`)} className="flex items-center gap-2.5 rounded-lg px-1 py-2 text-[15px] text-ink"><I className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{ag.name}</Link></li>
              ); })}
              <li><Link to={path('ai-agents')} className="block px-1 py-2 text-[15px] font-semibold text-brand">{c.agents.detailLabels.allAgents} →</Link></li>
            </ul>
          </details>
          <p className="px-2 pb-1 pt-5 text-xs font-semibold uppercase tracking-wider text-ink-soft">{c.ui.nav.industries}</p>
          <ul>{industryKeys.map(k => <li key={k}><Link to={path(`industry:${k}`)} className="block rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink">{c.industries[k].name}</Link></li>)}</ul>
          {site.appUrl && <ul className="mt-4 border-t border-slate-200 pt-4"><li><a href={site.appUrl} className="block rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink">{c.ui.nav.signIn}</a></li></ul>}
          <div className="mt-6 grid gap-3">
            <LinkButton to={path('consultation')} variant="accent" event="click_consultation">{c.ui.cta.consult}</LinkButton>
            <LinkButton to={path('demo')} variant="outline" event="click_demo">{c.ui.cta.demo}</LinkButton>
          </div>
          {(site.contact.phone || site.contact.email) && (
            <ul className="mt-5 grid gap-1 border-t border-slate-200 pt-4 text-[15px]" data-testid="mobile-menu-contact">
              {site.contact.phone && <li><a href={telHref(site.contact.phone)} onClick={() => track('click_phone', { placement: 'mobile_menu' })} className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 font-semibold text-brand"><Phone className="h-5 w-5" aria-hidden="true" />{site.contact.phone}</a></li>}
              {site.contact.email && <li><a href={`mailto:${site.contact.email}`} onClick={() => track('click_email', { placement: 'mobile_menu' })} className="flex items-center gap-2.5 break-all rounded-lg px-2 py-2.5 font-medium text-ink"><Mail className="h-5 w-5 shrink-0" aria-hidden="true" />{site.contact.email}</a></li>}
            </ul>
          )}
        </nav>
      )}
    </header>
  );
}
