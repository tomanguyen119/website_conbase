import type { ArticleKey, IndustryKey, SolutionKey } from '../i18n/routes';
import type { ShotId } from './shots';

/** Implementation status, from CONBASE_FEATURE_INVENTORY.md. Never mark something "live" that the ERP does not do. */
export type FeatureStatus = 'live' | 'partial' | 'roadmap';

export interface FeatureGroup { title: string; status?: FeatureStatus; items: (string | { text: string; status: FeatureStatus })[] }
export interface Benefit { title: string; text: string }
export interface ShotRef { id: ShotId }

export interface SolutionContent {
  key: SolutionKey;
  product: string; // e.g. "ConBase Estimate"
  name: string;
  short: string; // card description
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroLead: string;
  highlights: string[]; // 3 short proof points in the hero
  groups: FeatureGroup[];
  benefits: Benefit[];
  flowTitle: string;
  flow: string[];
  shots: ShotId[]; // first = hero
  notes?: string[]; // honest scope notes
  related: SolutionKey[];
  faq?: { q: string; a: string }[];
}

export interface IndustryContent {
  key: IndustryKey;
  name: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  heroTitle: string;
  heroLead: string;
  context: string[]; // đặc thù ngành
  challenges: Benefit[];
  solution: string[];
  modules: SolutionKey[];
  process: { title: string; text: string }[];
  benefits: Benefit[];
  shot: ShotId;
  /** answers[i] = how ConBase handles challenges[i] (same order, same length). */
  answers: string[];
  /** Questions management can answer from ConBase data – no customer claims. */
  questions: string[];
  /** Real screenshots (3) shown in the gallery, other than the hero shot. */
  gallery: ShotId[];
}

export type { ArticleBlock, ArticleFaq } from './articles';
export interface ArticleContent {
  key: ArticleKey;
  title: string;
  description: string;
  category: string;
  author: string;
  published: string; // ISO date
  updated?: string;
  readingMinutes: number;
  cover: ShotId;
  related: ArticleKey[];
  modules: SolutionKey[];
}
