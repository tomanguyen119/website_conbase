import { Link } from 'react-router-dom';
import { CalendarCheck, MessageSquareText, Phone } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { site, telHref } from '../config/site';
import { track } from '../lib/analytics';

/**
 * Fixed bottom bar on small screens: a square call button, an outlined "consultation" button and a filled "demo" button
 * in the ConBase colours. The call button only appears when a real hotline is configured.
 */
export function MobileCtaBar({ hidden = false }: { hidden?: boolean }) {
  const { c, path } = useLocale();
  if (hidden) return null;
  const phone = site.contact.phone;
  const btn = 'flex h-12 items-center justify-center gap-1.5 rounded-xl text-[14px] font-semibold leading-tight min-[400px]:gap-2 min-[400px]:text-[15px]';
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-slate-200 bg-white/95 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-2.5 shadow-[0_-6px_20px_rgba(8,38,83,0.10)] backdrop-blur lg:hidden" data-testid="mobile-cta-bar">
      {phone && (
        <a href={telHref(phone)} onClick={() => track('click_phone', { placement: 'mobile_bar' })} aria-label={`${c.ui.mobileBar.call} ${phone}`}
          className={`${btn} w-14 shrink-0 border border-slate-200 bg-white text-brand shadow-sm`}>
          <Phone className="h-5 w-5" aria-hidden="true" />
        </a>
      )}
      <Link to={path('consultation')} onClick={() => track('click_consultation', { placement: 'mobile_bar' })}
        className={`${btn} min-w-0 flex-1 border border-slate-300 bg-white text-ink`}>
        <MessageSquareText className="h-[18px] w-[18px] shrink-0 text-brand" aria-hidden="true" /><span className="truncate">{c.ui.mobileBar.consult}</span>
      </Link>
      <Link to={path('demo')} onClick={() => track('click_demo', { placement: 'mobile_bar' })}
        className={`${btn} min-w-0 flex-1 bg-gradient-to-r from-accent to-accent-600 text-navy shadow-[0_4px_14px_rgba(255,140,0,0.35)]`}>
        <CalendarCheck className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /><span className="truncate">{c.ui.mobileBar.demo}</span>
      </Link>
    </div>
  );
}
