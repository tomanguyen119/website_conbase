import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { FeatureStatus } from '../content/types';
import { useLocale } from '../i18n/context';
import { track } from '../lib/analytics';

export const Container = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-site px-5 sm:px-8 ${className}`}>{children}</div>
);

export function Section({ children, className = '', tone = 'white', id, labelledBy }: { children: ReactNode; className?: string; tone?: 'white' | 'canvas' | 'navy'; id?: string; labelledBy?: string }) {
  const bg = tone === 'canvas' ? 'bg-canvas' : tone === 'navy' ? 'bg-navy text-white' : 'bg-white';
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${bg} py-16 sm:py-24 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export const Eyebrow = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <p className={`mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] ${light ? 'text-accent' : 'text-accent-700'}`}>{children}</p>
);

export function SectionHead({ eyebrow, title, lead, id, light = false, center = false }: { eyebrow?: string; title: string; lead?: string; id?: string; light?: boolean; center?: boolean }) {
  return (
    <div className={`mb-10 max-w-3xl sm:mb-14 ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 id={id} className={`font-display text-3xl font-bold leading-tight tracking-tight sm:text-[40px] ${light ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {lead && <p className={`mt-4 text-lg leading-relaxed ${light ? 'text-white/75' : 'text-ink-muted'}`}>{lead}</p>}
    </div>
  );
}

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'white';
const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-700 shadow-sm',
  accent: 'bg-accent text-navy hover:bg-accent-600 shadow-sm',
  outline: 'border border-brand/25 text-brand hover:border-brand hover:bg-brand-50',
  ghost: 'text-brand hover:bg-brand-50',
  white: 'border border-white/30 text-white hover:bg-white/10',
};

export function LinkButton({ to, children, variant = 'primary', size = 'md', event, className = '', arrow = false }: {
  to: string; children: ReactNode; variant?: Variant; size?: 'sm' | 'md' | 'lg'; event?: string; className?: string; arrow?: boolean;
}) {
  const sz = size === 'lg' ? 'h-[52px] px-7 text-[15px]' : size === 'sm' ? 'h-9 px-4 text-sm' : 'h-11 px-5 text-[15px]';
  const cls = `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${sz} ${variants[variant]} ${className}`;
  const onClick = event ? () => track(event, { link_url: to }) : undefined;
  const inner = <>{children}{arrow && <ArrowRight className="h-4 w-4" aria-hidden="true" />}</>;
  if (/^(https?:|tel:|mailto:)/.test(to)) return <a href={to} className={cls} onClick={onClick} {...(to.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>;
  return <Link to={to} className={cls} onClick={onClick}>{inner}</Link>;
}

const statusCls: Record<FeatureStatus, string> = {
  live: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  partial: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  roadmap: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};
export function StatusBadge({ status }: { status: FeatureStatus }) {
  const { c } = useLocale();
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${statusCls[status]}`}>{c.ui.status[status]}</span>;
}
