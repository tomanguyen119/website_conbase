import { createContext, useContext, type ReactNode } from 'react';
import { content, type Content } from '../content';
import { pathOf, type Locale } from './routes';

interface Ctx { locale: Locale; c: Content; path: (id: string) => string; pathname: string }
const LocaleContext = createContext<Ctx | null>(null);

export function LocaleProvider({ locale, pathname, children }: { locale: Locale; pathname: string; children: ReactNode }) {
  const value: Ctx = { locale, c: content(locale), path: id => pathOf(id, locale), pathname };
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Ctx {
  const v = useContext(LocaleContext);
  if (!v) throw new Error('useLocale outside LocaleProvider');
  return v;
}

export const formatDate = (iso: string, locale: Locale) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
