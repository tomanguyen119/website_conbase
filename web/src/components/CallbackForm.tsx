import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, PhoneCall } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { site } from '../config/site';
import { submitLead } from '../lib/api';
import { readAttribution } from '../lib/attribution';
import { track } from '../lib/analytics';

/** Short "call me back" form (name + phone + consent). Stores a CALLBACK lead; no e-mail is sent to the visitor. */
export function CallbackForm({ placement, tone = 'dark' }: { placement: string; tone?: 'dark' | 'light' }) {
  const { c, locale, path } = useLocale();
  const t = c.ui.callback;
  const e = c.pages.form.errors;
  const uid = useId();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState('');
  const [err, setErr] = useState<{ name?: string; phone?: string; consent?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const started = useRef(0);
  useEffect(() => { started.current = Date.now(); }, []);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const x: typeof err = {};
    if (!name.trim()) x.name = e.required;
    const digits = phone.replace(/[\s().+-]/g, '');
    if (!phone.trim()) x.phone = e.required; else if (!/^\d{9,15}$/.test(digits)) x.phone = e.phone;
    if (!consent) x.consent = e.consent;
    setErr(x);
    if (Object.keys(x).length) return;
    setSending(true);
    const r = await submitLead({
      type: 'CALLBACK', fullName: name.trim().slice(0, 120), phone: phone.trim(), consent, consentVersion: site.consentVersion, locale,
      sourcePage: window.location.pathname, website: hp, elapsedMs: Date.now() - started.current, leadSource: 'WEBSITE', ...readAttribution(),
    });
    setSending(false);
    if (r.ok) { setCode(r.code); track('submit_lead', { form_type: 'CALLBACK', placement, locale }); return; }
    setErr({ form: r.kind === 'rateLimited' ? e.rateLimited : r.kind === 'network' ? e.network : r.kind === 'validation' ? e.summary : e.server });
  }

  const dark = tone === 'dark';
  const box = dark ? 'bg-white/10 ring-1 ring-white/20' : 'bg-white ring-1 ring-slate-200 shadow-card';
  const txt = dark ? 'text-white' : 'text-ink';
  const sub = dark ? 'text-white/80' : 'text-ink-muted';
  const input = (bad?: string) => `h-11 w-full rounded-lg border bg-white px-3.5 text-[15px] text-ink outline-none focus:ring-2 focus:ring-accent/40 ${bad ? 'border-red-500' : 'border-slate-300'}`;
  const errCls = dark ? 'mt-1 text-[13px] font-semibold text-amber-200' : 'mt-1 text-[13px] font-medium text-red-700';

  if (code) {
    return (
      <div className={`rounded-2xl p-5 ${box}`} role="status" data-testid={`callback-done-${placement}`}>
        <p className={`flex items-center gap-2 text-[15.5px] font-semibold ${txt}`}><CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />{t.done} <span className="font-mono">{code}</span></p>
        <p className={`mt-1 text-[14px] ${sub}`}>{t.doneNote}</p>
      </div>
    );
  }
  return (
    <form noValidate onSubmit={onSubmit} className={`rounded-2xl p-5 ${box}`} aria-labelledby={`${uid}-t`} data-testid={`callback-${placement}`}>
      <p id={`${uid}-t`} className={`flex items-center gap-2 text-[15.5px] font-semibold ${txt}`}><PhoneCall className="h-5 w-5 text-accent" aria-hidden="true" />{t.title}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor={`${uid}-n`} className="sr-only">{t.name}</label>
          <input id={`${uid}-n`} name="fullName" autoComplete="name" maxLength={120} placeholder={t.name} value={name} onChange={ev => setName(ev.target.value)}
            className={input(err.name)} aria-invalid={err.name ? true : undefined} aria-describedby={err.name ? `${uid}-en` : undefined} />
          {err.name && <p id={`${uid}-en`} className={errCls}>{err.name}</p>}
        </div>
        <div>
          <label htmlFor={`${uid}-p`} className="sr-only">{t.phone}</label>
          <input id={`${uid}-p`} name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder={t.phone} value={phone} onChange={ev => setPhone(ev.target.value)}
            className={input(err.phone)} aria-invalid={err.phone ? true : undefined} aria-describedby={err.phone ? `${uid}-ep` : undefined} />
          {err.phone && <p id={`${uid}-ep`} className={errCls}>{err.phone}</p>}
        </div>
        <button type="submit" disabled={sending} className="h-11 whitespace-nowrap rounded-lg bg-accent px-5 text-[15px] font-semibold text-navy hover:bg-accent-600 disabled:opacity-70">
          {sending ? c.pages.form.sending : t.submit}
        </button>
      </div>
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <input tabIndex={-1} autoComplete="off" name="website" value={hp} onChange={ev => setHp(ev.target.value)} />
      </div>
      <label className={`mt-3 flex cursor-pointer gap-2.5 text-[13.5px] leading-relaxed ${sub}`}>
        <input type="checkbox" checked={consent} onChange={ev => setConsent(ev.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#FF8A00]"
          aria-invalid={err.consent ? true : undefined} />
        <span>{t.consent} <Link to={path('privacy')} target="_blank" className={`font-semibold underline ${dark ? 'text-white' : 'text-brand'}`}>{c.pages.form.fields.consentLink}</Link>.</span>
      </label>
      {err.consent && <p className={errCls}>{err.consent}</p>}
      {err.form && <p role="alert" className={errCls}>{err.form}</p>}
    </form>
  );
}
