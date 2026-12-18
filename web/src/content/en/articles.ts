import type { ArticleKey } from '../../i18n/routes';
import type { ArticleContent } from '../types';
import { articleRecords } from '../articles';

/** EN view of the knowledge-centre articles (source: src/content/articles/*.json). */
export const articles: Record<ArticleKey, ArticleContent> = Object.fromEntries(articleRecords.map(r => {
  const { slug: _slug, ...l } = r.en;
  return [r.key, { ...l, key: r.key, published: r.published, updated: r.updated, cover: r.cover, modules: r.modules, related: r.related }];
}));
