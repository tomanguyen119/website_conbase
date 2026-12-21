import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { industryKeys, solutionKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { site, telHref, zaloHref } from '../config/site';
import { track } from '../lib/analytics';
import { Logo } from './Logo';
import { catalogPdf } from './CatalogBand';
import { Container } from './ui';

export function Footer() {
  const { c, path, locale } = useLocale();
  const f = c.ui.footer;
  const { phone, email, zalo, address } = site.contact;
  const link = 'text-[14.5px] text-white/70 hover:text-white';
  const head = 'mb-4 text-sm font-semibold uppercase tracking-wider text-white';
  return (
    <footer className="bg-navy pb-24 pt-16 text-white lg:pb-10">
      <Container>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo inverted height={52} />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/75">{f.tagline}</p>
            <p className="mt-2 max-w-sm text-[15px] font-semibold text-accent">{f.slogan}</p>
            <p className="mt-6 text-sm text-white/60">{f.poweredBy} <span className="font-semibold text-white">xFlow AI</span></p>
          </div>
          <div>
            <h2 className={head}>{f.solutions}</h2>
            <ul className="space-y-2.5">{solutionKeys.map(k => <li key={k}><Link className={link} to={path(`solution:${k}`)}>{c.solutions[k].name}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>{f.industries}</h2>
            <ul className="space-y-2.5">{industryKeys.map(k => <li key={k}><Link className={link} to={path(`industry:${k}`)}>{c.industries[k].name}</Link></li>)}</ul>
            <h2 className={`${head} mt-8`}>{f.company}</h2>
            <ul className="space-y-2.5">
              <li><Link className={link} to={path('about')}>{c.ui.nav.about}</Link></li>
              <li><Link className={link} to={path('pricing')}>{c.ui.nav.pricing}</Link></li>
              <li><Link className={link} to={path('platform')}>{c.ui.nav.platform}</Link></li>
              <li><Link className={link} to={path('security')}>{c.security.eyebrow}</Link></li>
              <li><Link className={link} to={path('architecture')}>{c.architecture.eyebrow}</Link></li>
              <li><Link className={link} to={path('ai-agents')}>{c.agents.eyebrow}</Link></li>
              <li><Link className={link} to={path('insights')}>{c.ui.nav.insights}</Link></li>
              <li><Link className={link} to={path('resources')}>{c.ui.resourcesNav}</Link></li>
              <li><a className={link} href={catalogPdf(locale)} target="_blank" rel="noopener" onClick={() => track('view_catalog', { locale, placement: 'footer' })}>{c.ui.catalog.footer}</a></li>
              <li><Link className={link} to={path('compare')}>{c.ui.compareNav}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={head}>{f.contact}</h2>
            <ul className="space-y-3 text-[14.5px]">
              {phone && <li><a href={telHref(phone)} onClick={() => track('click_phone')} className="inline-flex items-center gap-2 text-white/80 hover:text-white"><Phone className="h-4 w-4" aria-hidden="true" />{phone}</a></li>}
              {email && <li><a href={`mailto:${email}`} onClick={() => track('click_email')} className="inline-flex items-center gap-2 text-white/80 hover:text-white"><Mail className="h-4 w-4" aria-hidden="true" />{email}</a></li>}
              {zalo && <li><a href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" onClick={() => track('click_zalo')} className="inline-flex items-center gap-2 text-white/80 hover:text-white"><MessageCircle className="h-4 w-4" aria-hidden="true" />Zalo</a></li>}
              {address && <li className="flex gap-2 text-white/70"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{address}</li>}
              {!phone && !email && !zalo && <li className="text-white/70">{f.contactFallback}</li>}
            </ul>
            <div className="mt-6 flex flex-col gap-3">
              <Link to={path('consultation')} onClick={() => track('click_consultation', { placement: 'footer' })} className="inline-flex h-11 items-center justify-center rounded-lg bg-accent px-5 text-[15px] font-semibold text-navy hover:bg-accent-600">{c.ui.cta.consult}</Link>
              <Link to={path('demo')} onClick={() => track('click_demo', { placement: 'footer' })} className="inline-flex h-11 items-center justify-center rounded-lg border border-white/30 px-5 text-[15px] font-semibold text-white hover:bg-white/10">{c.ui.cta.demo}</Link>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <div><p>© {new Date().getFullYear()} ConBase. {f.rights}</p><p className="mt-1 text-[13px] text-white/50" data-testid="footer-legal">{f.legal}</p></div>
          <Link to={path('privacy')} className="hover:text-white">{f.privacy}</Link>
        </div>
      </Container>
    </footer>
  );
}
