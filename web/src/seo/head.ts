import { site } from '../config/site';
import { content } from '../content';
import type { ShotId } from '../content/shots';
import { shotSrc } from '../content/shots';
import { getArticleBody } from '../content/articles';
import { figureImagePath } from '../components/diagrams/types';
import { locales, matchPath, localeOfPath, pathOf, type Locale, type PageDef, type SolutionKey, type IndustryKey, type ArticleKey, type AgentCode } from '../i18n/routes';
import { agentCard } from '../content/agentCard';

export interface Crumb { name: string; path: string }
export interface HeadData {
  lang: Locale; title: string; description: string; canonical?: string; robots: string;
  alternates: { hreflang: string; href: string }[]; ogType: 'website' | 'article'; ogImage: string; ogImageAlt: string; ogImageSize?: [number, number]; jsonLd: object[];
}

const abs = (p: string) => site.url + (p === '/' ? '/' : p);

/** Page names for breadcrumbs, in the page's language. */
function nameOf(page: PageDef, locale: Locale): string {
  const c = content(locale);
  switch (page.kind) {
    case 'home': return c.ui.breadcrumbHome;
    case 'solutions': return c.ui.nav.solutions;
    case 'solution': return c.solutions[page.param as SolutionKey].name;
    case 'industries': return c.ui.nav.industries;
    case 'industry': return c.industries[page.param as IndustryKey].name;
    case 'platform': return c.ui.nav.platform;
    case 'about': return c.ui.nav.about;
    case 'consultation': return c.ui.cta.consult;
    case 'demo': return c.ui.cta.demo;
    case 'thanks': return c.pages.thanks.metaTitle;
    case 'insights': return c.ui.nav.insights;
    case 'article': return c.articles[page.param as ArticleKey].title;
    case 'privacy': return c.ui.footer.privacy;
    case 'pricing': return c.ui.nav.pricing;
    case 'quote': return c.pricing.quote.eyebrow;
    case 'compare': return c.ui.compareNav;
    case 'resources': return c.ui.resourcesNav;
    case 'security': return c.security.eyebrow;
    case 'architecture': return c.architecture.eyebrow;
    case 'agents': return c.agents.eyebrow;
    case 'agent': return agentCard(c, page.param as AgentCode).name;
  }
}

export function trailFor(page: PageDef, locale: Locale): Crumb[] {
  const t: Crumb[] = [{ name: nameOf({ id: 'home', kind: 'home', paths: { vi: '/vi', en: '/en' } }, locale), path: pathOf('home', locale) }];
  if (page.kind === 'home') return t;
  const parent = page.kind === 'solution' ? 'solutions' : page.kind === 'industry' ? 'industries' : page.kind === 'article' ? 'insights' : page.kind === 'quote' ? 'pricing' : page.kind === 'security' || page.kind === 'architecture' ? 'platform' : undefined;
  if (page.kind === 'agents' || page.kind === 'agent') {
    t.push({ name: nameOf({ id: 'solutions', kind: 'solutions', paths: { vi: '', en: '' } }, locale), path: pathOf('solutions', locale) });
    t.push({ name: nameOf({ id: 'solution:ai', kind: 'solution', param: 'ai', paths: { vi: '', en: '' } }, locale), path: pathOf('solution:ai', locale) });
  }
  if (page.kind === 'agent') t.push({ name: nameOf({ id: 'ai-agents', kind: 'agents', paths: { vi: '', en: '' } }, locale), path: pathOf('ai-agents', locale) });
  if (parent) t.push({ name: nameOf({ id: parent, kind: parent, paths: { vi: '', en: '' } } as PageDef, locale), path: pathOf(parent, locale) });
  t.push({ name: nameOf(page, locale), path: page.paths[locale] });
  return t;
}

function meta(page: PageDef, locale: Locale): { title: string; description: string; shot: ShotId } {
  const c = content(locale);
  const p = c.pages;
  switch (page.kind) {
    case 'home': return { title: p.home.metaTitle, description: p.home.metaDescription, shot: 'dashboard' };
    case 'solutions': return { title: p.solutionsIndex.metaTitle, description: p.solutionsIndex.metaDescription, shot: 'apps' };
    case 'solution': { const s = c.solutions[page.param as SolutionKey]; return { title: s.metaTitle, description: s.metaDescription, shot: s.shots[0] }; }
    case 'industries': return { title: p.industriesIndex.metaTitle, description: p.industriesIndex.metaDescription, shot: 'projects' };
    case 'industry': { const s = c.industries[page.param as IndustryKey]; return { title: s.metaTitle, description: s.metaDescription, shot: s.shot }; }
    case 'platform': return { title: p.platform.metaTitle, description: p.platform.metaDescription, shot: 'executive360' };
    case 'about': return { title: p.about.metaTitle, description: p.about.metaDescription, shot: 'dashboard' };
    case 'consultation': return { title: p.form.consultation.metaTitle, description: p.form.consultation.metaDescription, shot: 'dashboard' };
    case 'demo': return { title: p.form.demo.metaTitle, description: p.form.demo.metaDescription, shot: 'dashboard' };
    case 'thanks': return { title: p.thanks.metaTitle, description: p.thanks.text, shot: 'dashboard' };
    case 'insights': return { title: p.insights.metaTitle, description: p.insights.metaDescription, shot: 'dashboard' };
    case 'article': { const a = c.articles[page.param as ArticleKey]; return { title: `${a.title} | ConBase`, description: a.description, shot: a.cover }; }
    case 'privacy': return { title: c.legal.metaTitle, description: c.legal.metaDescription, shot: 'dashboard' };
    case 'pricing': return { title: c.pricing.metaTitle, description: c.pricing.metaDescription, shot: 'executive360' };
    case 'quote': return { title: c.pricing.quote.metaTitle, description: c.pricing.quote.metaDescription, shot: 'dashboard' };
    case 'compare': return { title: c.compare.metaTitle, description: c.compare.metaDescription, shot: 'costControl' };
    case 'resources': return { title: c.resources.metaTitle, description: c.resources.metaDescription, shot: 'dashboard' };
    case 'security': return { title: c.security.metaTitle, description: c.security.metaDescription, shot: 'executive360' };
    case 'architecture': return { title: c.architecture.metaTitle, description: c.architecture.metaDescription, shot: 'apps' };
    case 'agents': return { title: c.agents.metaTitle, description: c.agents.metaDescription, shot: 'aiOs' };
    case 'agent': { const code = page.param as AgentCode; return { title: `${agentCard(c, code).name} | ${c.agents.eyebrow} ConBase`, description: c.agents.details[code].summary, shot: 'aiOs' }; }
  }
}

const organization = () => ({
  '@type': 'Organization', '@id': `${site.url}/#organization`, name: site.brand, alternateName: site.fullName, url: site.url + '/',
  logo: `${site.url}/images/branding/conbase-logo.png`,
  parentOrganization: { '@type': 'Organization', name: site.legalEntity.name, alternateName: [site.legalEntity.nameEn, site.developer], taxID: site.legalEntity.taxId,
    address: { '@type': 'PostalAddress', streetAddress: site.legalEntity.streetAddress, addressLocality: site.legalEntity.addressLocality, addressCountry: site.legalEntity.addressCountry } },
  ...(site.contact.email || site.contact.phone ? { contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', ...(site.contact.email ? { email: site.contact.email } : {}), ...(site.contact.phone ? { telephone: site.contact.phone } : {}), availableLanguage: ['vi', 'en'] }] } : {}),
});

const software = (description: string, url: string, name = site.fullName) => ({
  '@type': 'SoftwareApplication', name, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Construction ERP',
  operatingSystem: 'Web', inLanguage: 'vi', url, description, publisher: { '@id': `${site.url}/#organization` },
});

export function headFor(pathname: string): HeadData {
  const m = matchPath(pathname);
  if (!m) {
    const locale = localeOfPath(pathname);
    const c = content(locale);
    return { lang: locale, title: c.ui.notFound.meta, description: c.ui.notFound.text, robots: 'noindex, follow', alternates: [], ogType: 'website', ogImage: abs(shotSrc('dashboard')), ogImageAlt: c.shots.dashboard.alt, jsonLd: [] };
  }
  const { page, locale } = m;
  const c = content(locale);
  const { title, description, shot } = meta(page, locale);
  const canonical = abs(page.paths[locale]);
  const alternates = page.noindex ? [] : [
    ...locales.map(l => ({ hreflang: l, href: abs(page.paths[l]) })),
    { hreflang: 'x-default', href: abs(page.paths.vi) },
  ];
  const jsonLd: object[] = [organization()];
  if (page.kind === 'home') {
    jsonLd.push({ '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url + '/', name: site.brand, inLanguage: locale, publisher: { '@id': `${site.url}/#organization` } });
    jsonLd.push(software(description, canonical));
  }
  if (page.kind === 'solution') jsonLd.push(software(description, canonical, c.solutions[page.param as SolutionKey].product));
  if (page.kind !== 'home') {
    jsonLd.push({ '@type': 'BreadcrumbList', itemListElement: trailFor(page, locale).map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: abs(b.path) })) });
  }
  if (page.kind === 'security' || page.kind === 'architecture' || page.kind === 'agents') {
    const f = page.kind === 'security' ? c.security.faq : page.kind === 'agents' ? c.agents.faq : c.architecture.faq;
    jsonLd.push({ '@type': 'FAQPage', mainEntity: f.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });
  }
  if (page.kind === 'compare') {
    jsonLd.push({ '@type': 'FAQPage', mainEntity: c.compare.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  if (page.kind === 'pricing') {
    // No Offer/price markup on purpose: prices are quoted per customer, never published.
    jsonLd.push({ '@type': 'FAQPage', mainEntity: c.pricing.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  if (page.kind === 'article') {
    const a = c.articles[page.param as ArticleKey];
    const body = getArticleBody(a.key, locale);
    jsonLd.push({
      '@type': 'Article', headline: a.title, description: a.description, inLanguage: locale, datePublished: a.published, dateModified: a.updated ?? a.published,
      author: { '@type': 'Organization', name: a.author }, publisher: { '@id': `${site.url}/#organization` },
      image: [abs(shotSrc(a.cover)), ...(body?.body ?? []).filter(b => b.type === 'figure' && b.figure).map(b => abs(figureImagePath(a.key, b.figure!.id, locale)))],
      mainEntityOfPage: canonical, articleSection: a.category,
      ...(body && { wordCount: body.body.reduce((n, b) => n + (b.text ?? b.items?.join(' ') ?? '').split(/\s+/).filter(Boolean).length, 0) }),
    });
    if (body?.faq.length) {
      jsonLd.push({ '@type': 'FAQPage', mainEntity: body.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    }
  }
  return {
    lang: locale, title, description, canonical: page.noindex ? undefined : canonical,
    robots: page.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    alternates, ogType: page.kind === 'article' ? 'article' : 'website', jsonLd,
    // Articles get their own 1200×630 card (scripts/render-og.mjs); other pages use a real screenshot.
    ...(page.kind === 'article'
      ? { ogImage: abs(`/images/og/${page.param}-${locale}.jpg`), ogImageAlt: title, ogImageSize: [1200, 630] as [number, number] }
      : { ogImage: abs(shotSrc(shot)), ogImageAlt: c.shots[shot].alt }),
  };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Head tags as HTML (used by the prerender step). Every tag carries data-head so the client can replace them on navigation. */
export function renderHeadHtml(h: HeadData): string {
  const t: string[] = [
    `<title>${esc(h.title)}</title>`,
    `<meta data-head name="description" content="${esc(h.description)}">`,
    `<meta data-head name="robots" content="${h.robots}">`,
  ];
  if (h.canonical) t.push(`<link data-head rel="canonical" href="${h.canonical}">`);
  for (const a of h.alternates) t.push(`<link data-head rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`);
  const og: [string, string][] = [
    ['og:type', h.ogType], ['og:site_name', site.brand], ['og:title', h.title], ['og:description', h.description], ['og:locale', h.lang === 'vi' ? 'vi_VN' : 'en_US'],
    ['og:image', h.ogImage], ['og:image:width', String(h.ogImageSize?.[0] ?? 1600)], ['og:image:height', String(h.ogImageSize?.[1] ?? 1000)], ['og:image:alt', h.ogImageAlt],
  ];
  if (h.canonical) og.push(['og:url', h.canonical]);
  for (const [k, v] of og) t.push(`<meta data-head property="${k}" content="${esc(v)}">`);
  for (const [k, v] of [['twitter:card', 'summary_large_image'], ['twitter:title', h.title], ['twitter:description', h.description], ['twitter:image', h.ogImage]] as const) t.push(`<meta data-head name="${k}" content="${esc(v)}">`);
  if (h.jsonLd.length) t.push(`<script data-head type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': h.jsonLd }).replace(/</g, '\\u003c')}</script>`);
  return t.join('\n    ');
}

/** Client-side: replace head tags after an in-app navigation. */
export function applyHead(h: HeadData) {
  document.title = h.title;
  document.documentElement.lang = h.lang;
  document.head.querySelectorAll('[data-head]').forEach(n => n.remove());
  const tpl = document.createElement('template');
  tpl.innerHTML = renderHeadHtml(h).replace(/^<title>.*?<\/title>/, '');
  document.head.append(...Array.from(tpl.content.childNodes).filter(n => n.nodeType === 1));
}
