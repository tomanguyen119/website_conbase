import { Mail, MessageCircle, Phone } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { site, telHref, zaloHref } from '../config/site';
import { track } from '../lib/analytics';
import { Container, LinkButton } from './ui';
import { CallbackForm } from './CallbackForm';

/** Closing call-to-action used at the end of every content page. */
export function CtaBand({ title, text }: { title?: string; text?: string }) {
  const { c, path } = useLocale();
  const { phone, email, zalo } = site.contact;
  const chip = 'inline-flex items-center gap-2 text-[15px] font-medium text-white/85 hover:text-white';
  return (
    <section className="relative overflow-hidden bg-brand py-16 text-white sm:py-20" aria-labelledby="cta-band-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(255,138,0,0.25),transparent_45%)]" aria-hidden="true" />
      <Container className="relative">
        <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 id="cta-band-title" className="font-display text-3xl font-bold leading-tight sm:text-[38px]">{title ?? c.ui.ctaBand.title}</h2>
            <p className="mt-4 max-w-2xl text-lg text-white/80">{text ?? c.ui.ctaBand.text}</p>
            {(phone || email || zalo) && (
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                {phone && <a className={chip} href={telHref(phone)} onClick={() => track('click_phone', { placement: 'cta_band' })}><Phone className="h-4 w-4" aria-hidden="true" />{phone}</a>}
                {email && <a className={chip} href={`mailto:${email}`} onClick={() => track('click_email', { placement: 'cta_band' })}><Mail className="h-4 w-4" aria-hidden="true" />{email}</a>}
                {zalo && <a className={chip} href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" onClick={() => track('click_zalo', { placement: 'cta_band' })}><MessageCircle className="h-4 w-4" aria-hidden="true" />{c.ui.cta.zalo}</a>}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <LinkButton to={path('consultation')} variant="accent" size="lg" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
            <LinkButton to={path('demo')} variant="white" size="lg" event="click_demo">{c.ui.cta.demo}</LinkButton>
          </div>
        </div>
        <div className="mt-10"><CallbackForm placement="cta_band" /></div>
      </Container>
    </section>
  );
}
