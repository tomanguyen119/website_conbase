import { Link } from 'react-router-dom';
import { CalendarCheck, MessageSquareText, Phone } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { site, telHref } from '../config/site';
import { track } from '../lib/analytics';

/** Fixed bottom bar on small screens. The call button only appears when a real hotline is configured. */
export function MobileCtaBar({ hidden = false }: { hidden?: boolean }) {
  const { c, path } = useLocale();
  if (hidden) return null;
  const phone = site.contact.phone;
  const cell = 'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[12.5px] font-semibold';
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(8,38,83,0.08)] backdrop-blur lg:hidden">
      {phone && <a href={telHref(phone)} onClick={() => track('click_phone', { placement: 'mobile_bar' })} className={`${cell} text-brand`}><Phone className="h-5 w-5" aria-hidden="true" />{c.ui.mobileBar.call}</a>}
      <Link to={path('demo')} onClick={() => track('click_demo', { placement: 'mobile_bar' })} className={`${cell} text-brand`}><CalendarCheck className="h-5 w-5" aria-hidden="true" />{c.ui.mobileBar.demo}</Link>
      <Link to={path('consultation')} onClick={() => track('click_consultation', { placement: 'mobile_bar' })} className={`${cell} m-1.5 rounded-lg bg-accent text-navy`}><MessageSquareText className="h-5 w-5" aria-hidden="true" />{c.ui.mobileBar.consult}</Link>
    </div>
  );
}
