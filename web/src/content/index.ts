import type { Locale, PageKind } from '../i18n/routes';
import type viBundle from './vi';
import { assemble, sectionNames, type Section } from './split';

/**
 * Site texts per language, split per page (content/split.ts): a small core every page needs, plus sections loaded only
 * by the pages that use them. The browser calls loadContent(locale, sectionsFor(kind)) before rendering a page
 * (main.tsx, App.tsx); the prerender registers everything up front and checks that each page renders identically
 * with only the parts the browser will load (scripts/prerender.mjs).
 */
export type Content = typeof viBundle;
export type { Section };

/** The sections each kind of page reads beyond the core. The prerender check fails the build if one is missing. */
const pageSections: Partial<Record<PageKind, Section[]>> = {
  solution: ['solutions'], industries: ['industries'], industry: ['industries'],
  platform: ['tech'], security: ['tech'], architecture: ['tech'],
  consultation: ['pricing'], demo: ['pricing'], quote: ['pricing'], thanks: ['pricing'], pricing: ['pricing'],
  compare: ['compare'], resources: ['resources'], agents: ['agents'], agent: ['agents'], privacy: ['legal'],
};
export const sectionsFor = (kind?: PageKind): Section[] => (kind && pageSections[kind]) || [];

const dict: Partial<Record<Locale, Content>> = {};
const have: Record<Locale, Set<Section>> = { vi: new Set(), en: new Set() };
const pending = new Map<string, Promise<void>>();
const core: Record<Locale, () => Promise<{ default: Record<string, unknown> }>> = {
  vi: () => import('virtual:content/vi/core'), en: () => import('virtual:content/en/core'),
};
const sections: Record<Locale, Record<Section, () => Promise<{ default: Record<string, unknown> }>>> = {
  vi: { solutions: () => import('virtual:content/vi/solutions'), industries: () => import('virtual:content/vi/industries'), agents: () => import('virtual:content/vi/agents'), pricing: () => import('virtual:content/vi/pricing'), compare: () => import('virtual:content/vi/compare'), resources: () => import('virtual:content/vi/resources'), tech: () => import('virtual:content/vi/tech'), legal: () => import('virtual:content/vi/legal') },
  en: { solutions: () => import('virtual:content/en/solutions'), industries: () => import('virtual:content/en/industries'), agents: () => import('virtual:content/en/agents'), pricing: () => import('virtual:content/en/pricing'), compare: () => import('virtual:content/en/compare'), resources: () => import('virtual:content/en/resources'), tech: () => import('virtual:content/en/tech'), legal: () => import('virtual:content/en/legal') },
};

/** Prerender: every text of a language is available synchronously. */
export const registerContent = (locale: Locale, c: Content) => { dict[locale] = c; sectionNames.forEach(s => have[locale].add(s)); };
export const isContentLoaded = (locale: Locale, secs: Section[] = []) => !!dict[locale] && secs.every(s => have[locale].has(s));

const once = (key: string, f: () => Promise<void>) => {
  if (!pending.has(key)) pending.set(key, f().catch(e => { pending.delete(key); throw e; }));
  return pending.get(key)!;
};
export async function loadContent(locale: Locale, secs: Section[] = []): Promise<void> {
  await once(locale, async () => { if (!dict[locale]) dict[locale] = (await core[locale]()).default as unknown as Content; });
  await Promise.all(secs.filter(s => !have[locale].has(s)).map(s => once(`${locale}:${s}`, async () => {
    const part = (await sections[locale][s]()).default;
    assemble(dict[locale] as unknown as Record<string, unknown>, part);
    have[locale].add(s);
  })));
}
/** Every section of a language, e.g. on idle so later in-app navigation does not wait. */
export const loadAllContent = (locale: Locale) => loadContent(locale, [...sectionNames]);

export function content(locale: Locale): Content {
  const c = dict[locale];
  if (!c) throw new Error(`Content for "${locale}" is not loaded yet`);
  return c;
}

/** Prerender check only: render with a given (partial) set of texts, then restore. */
export function withContent<T>(locale: Locale, c: Content, f: () => T): T {
  const prev = dict[locale];
  dict[locale] = c;
  try { return f(); } finally { dict[locale] = prev; }
}
