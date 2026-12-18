import type { Locale } from '../i18n/routes';
import { ui as viUi, shotText as viShots } from './vi/ui';
import { ui as enUi, shotText as enShots } from './en/ui';
import { pages as viPages } from './vi/pages';
import { pages as enPages } from './en/pages';
import { solutions as viSolutions } from './vi/solutions';
import { solutions as enSolutions } from './en/solutions';
import { industries as viIndustries } from './vi/industries';
import { industries as enIndustries } from './en/industries';
import { articles as viArticles } from './vi/articles';
import { articles as enArticles } from './en/articles';
import { legal as viLegal } from './vi/legal';
import { legal as enLegal } from './en/legal';
import { pricing as viPricing } from './vi/pricing';
import { pricing as enPricing } from './en/pricing';

const dict = {
  vi: { ui: viUi, shots: viShots, pages: viPages, solutions: viSolutions, industries: viIndustries, articles: viArticles, legal: viLegal, pricing: viPricing },
  en: { ui: enUi, shots: enShots, pages: enPages, solutions: enSolutions, industries: enIndustries, articles: enArticles, legal: enLegal, pricing: enPricing },
};
export type Content = (typeof dict)['vi'];
export const content = (locale: Locale): Content => dict[locale] as Content;
