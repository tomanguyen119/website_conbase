import type { ArticleKey } from '../../i18n/routes';
import type { ArticleContent } from '../types';
import type { ArticleLocaleEntry } from '../articles';
import list from 'virtual:article-meta-vi';

/** VI view of the knowledge-centre articles (source: src/content/articles/*.json, bodies excluded). */
export const articles: Record<ArticleKey, ArticleContent> = Object.fromEntries((list as ArticleLocaleEntry[]).map(a => [a.key, a]));
