import type { Locale } from '../i18n/routes';
import type viBundle from './vi';

/**
 * Site texts per language. Each language is its own chunk: a page only downloads the language it is in.
 * The browser calls loadContent(locale) before rendering (main.tsx, App.tsx); the prerender registers both up front.
 */
export type Content = typeof viBundle;
const dict: Partial<Record<Locale, Content>> = {};
const loaders: Record<Locale, () => Promise<{ default: Content }>> = { vi: () => import('./vi'), en: () => import('./en') };

export const registerContent = (locale: Locale, c: Content) => { dict[locale] = c; };
export const isContentLoaded = (locale: Locale) => !!dict[locale];
export async function loadContent(locale: Locale): Promise<void> {
  if (!dict[locale]) dict[locale] = (await loaders[locale]()).default;
}
export function content(locale: Locale): Content {
  const c = dict[locale];
  if (!c) throw new Error(`Content for "${locale}" is not loaded yet`);
  return c;
}
