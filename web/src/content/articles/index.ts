import { useEffect, useState } from 'react';
import index from 'virtual:article-index';
import type { Locale, SolutionKey } from '../../i18n/routes';
import type { ShotId } from '../shots';
import type { FigureSpec } from '../../components/diagrams/types';

/**
 * Knowledge-centre articles. One JSON file per article (both languages) in this folder:
 * the same files feed the prerendered website and the SQL seed (scripts/export-articles-sql.mjs).
 * scripts/validate-articles.mjs checks them before every build.
 *
 * The index (`articleRecords`: key, slugs, dates) is always available; titles etc. come with each language's content chunk
 * (content/{vi,en}/articles.ts); bodies + FAQ are loaded per article:
 * eagerly in the prerender (entry-server.tsx), lazily (one small chunk each) in the browser.
 */
export interface ArticleBlock { type: 'p' | 'h2' | 'h3' | 'ul' | 'ol' | 'quote' | 'figure'; text?: string; items?: string[]; figure?: FigureSpec }
export interface ArticleFaq { q: string; a: string }
export interface ArticleLocaleMeta { slug: string; title: string; description: string; category: string; author: string; readingMinutes: number }
export interface ArticleLocaleData extends ArticleLocaleMeta { body: ArticleBlock[]; faq?: ArticleFaq[] }
interface Base { key: string; published: string; updated?: string; cover: ShotId; modules: SolutionKey[]; related: string[] }
export interface ArticleMeta extends Base { vi: ArticleLocaleMeta; en: ArticleLocaleMeta }
export interface ArticleRecord extends Base { vi: ArticleLocaleData; en: ArticleLocaleData }
export interface ArticleBody { body: ArticleBlock[]; faq: ArticleFaq[] }

/** Per-language list entry (no slug, no body) – see the article-meta plugin in vite.config.ts. */
export type ArticleLocaleEntry = Base & Omit<ArticleLocaleMeta, 'slug'>;
export interface ArticleIndexEntry { key: string; published: string; updated?: string; vi: string; en: string }

/** Newest first; same date → alphabetical by key, so the order is stable between builds. */
export const articleRecords: ArticleIndexEntry[] = index
  .slice().sort((a, b) => (b.updated ?? b.published).localeCompare(a.updated ?? a.published) || a.key.localeCompare(b.key));

const bodies = new Map<string, Record<Locale, ArticleBody>>();
const loaders = import.meta.glob<ArticleRecord>('./*.json', { import: 'default' });

export function registerArticleBodies(records: ArticleRecord[]) {
  for (const r of records) bodies.set(r.key, { vi: { body: r.vi.body, faq: r.vi.faq ?? [] }, en: { body: r.en.body, faq: r.en.faq ?? [] } });
}

export async function loadArticleBody(key: string): Promise<void> {
  if (bodies.has(key)) return;
  const load = loaders[`./${key}.json`];
  if (load) registerArticleBodies([await load()]);
}

export const getArticleBody = (key: string, locale: Locale): ArticleBody | undefined => bodies.get(key)?.[locale];

/** Body for an article page; triggers the lazy load after client-side navigation. */
export function useArticleBody(key: string, locale: Locale): ArticleBody | undefined {
  const [, rerender] = useState(0);
  useEffect(() => {
    let live = true;
    if (!bodies.has(key)) void loadArticleBody(key).then(() => live && rerender(n => n + 1));
    return () => { live = false; };
  }, [key]);
  return getArticleBody(key, locale);
}
