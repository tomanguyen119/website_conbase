import type { ReactNode } from 'react';
import { useLocale } from '../i18n/context';
import type { Crumb } from '../seo/head';
import { Breadcrumbs } from './Breadcrumbs';
import { Container, Eyebrow } from './ui';

export function PageHero({ trail, eyebrow, title, lead, children, aside }: { trail: Crumb[]; eyebrow?: string; title: string; lead?: string; children?: ReactNode; aside?: ReactNode }) {
  const { c } = useLocale();
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white pb-14 pt-8 sm:pb-20 sm:pt-10">
      <Container>
        <Breadcrumbs trail={trail} label={c.ui.breadcrumbHome} />
        <div className={aside ? 'grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]' : 'max-w-3xl'}>
          <div>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className="font-display text-[32px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[44px]">{title}</h1>
            {lead && <p className="mt-5 text-lg leading-relaxed text-ink-muted">{lead}</p>}
            {children}
          </div>
          {aside}
        </div>
      </Container>
    </section>
  );
}
