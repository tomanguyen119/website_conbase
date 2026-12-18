import { articleRecords } from '../content/articles';

export type Locale = 'vi' | 'en';
export const locales: Locale[] = ['vi', 'en'];

export const solutionKeys = ['bidding', 'estimation', 'project', 'work', 'construction', 'quality', 'bim', 'documents', 'assets', 'procurement', 'subcontracts', 'materials', 'contracts', 'approvals',
  'cost', 'finance', 'accounting', 'portals', 'carbon', 'reporting', 'ai'] as const;
export type SolutionKey = (typeof solutionKeys)[number];
export const industryKeys = ['general-contractor', 'contractor', 'building', 'industrial', 'infrastructure', 'mep', 'consulting'] as const;
/** AI agent templates (codes as in the ERP); each has its own detail page under the AI agents page. */
export const agentKeys = ['UNIFIED_INTELLIGENCE_AGENT', 'PROFIT_PROTECTION_AGENT', 'FIELD_AGENT', 'DIGITAL_TWIN_AGENT', 'BENCHMARK_AGENT', 'SUSTAINABILITY_AGENT',
  'TENDER_AGENT', 'CONTRACT_AGENT', 'MATERIAL_AGENT', 'FINANCE_AGENT', 'PROCUREMENT_AGENT', 'SUPPLIER_AGENT', 'FINANCING_AGENT'] as const;
export type AgentCode = (typeof agentKeys)[number];
export type IndustryKey = (typeof industryKeys)[number];
export type ArticleKey = string;
export const articleKeys: ArticleKey[] = articleRecords.map(a => a.key);
/** Pillar articles shown on the home page. */
export const featuredArticleKeys: ArticleKey[] = ['construction-erp-guide', 'cost-control-wbs-cbs', 'estimating-library'];

export type PageKind = 'home' | 'solutions' | 'solution' | 'industries' | 'industry' | 'platform' | 'about' | 'consultation' | 'demo'
  | 'thanks' | 'insights' | 'article' | 'privacy' | 'pricing' | 'quote' | 'compare' | 'resources' | 'security' | 'architecture' | 'agents' | 'agent';

export interface PageDef { id: string; kind: PageKind; param?: string; paths: Record<Locale, string>; noindex?: boolean }

const solutionSlugs: Record<SolutionKey, [string, string]> = {
  bidding: ['dau-thau', 'bidding'], estimation: ['du-toan', 'estimation'], project: ['quan-ly-du-an', 'project-management'], work: ['quan-ly-cong-viec', 'task-management'],
  construction: ['thi-cong', 'construction'], assets: ['tai-san-thiet-bi', 'assets-equipment'], procurement: ['mua-hang', 'procurement'], materials: ['vat-tu-kho', 'materials-warehouse'],
  contracts: ['quan-ly-hop-dong', 'contract-management'], cost: ['quan-ly-chi-phi', 'cost-management'], finance: ['tai-chinh', 'finance'],
  reporting: ['bao-cao', 'reporting'], ai: ['ai', 'ai'],
  quality: ['chat-luong-an-toan', 'quality-safety'], bim: ['mo-hinh-bim', 'bim'], approvals: ['quy-trinh-phe-duyet', 'approval-workflows'],
  accounting: ['ke-toan', 'accounting'], portals: ['cong-chu-dau-tu-nha-cung-cap', 'client-supplier-portals'],
  carbon: ['phat-trien-ben-vung-carbon', 'sustainability-carbon'],
  subcontracts: ['quan-ly-thau-phu', 'subcontract-management'],
  documents: ['quan-ly-ho-so-ban-ve', 'document-drawing-management'],
};
const agentSlugs: Record<AgentCode, [string, string]> = {
  UNIFIED_INTELLIGENCE_AGENT: ['agent-tong-hop-dieu-hanh', 'executive-summary-agent'], PROFIT_PROTECTION_AGENT: ['agent-bao-ve-loi-nhuan', 'profit-protection-agent'],
  FIELD_AGENT: ['agent-hien-truong', 'field-agent'], DIGITAL_TWIN_AGENT: ['agent-mo-hinh-bim', 'bim-model-agent'],
  BENCHMARK_AGENT: ['agent-so-sanh-hieu-qua-du-an', 'project-benchmark-agent'], SUSTAINABILITY_AGENT: ['agent-phat-thai-carbon', 'carbon-emissions-agent'],
  TENDER_AGENT: ['agent-dau-thau', 'bidding-agent'], CONTRACT_AGENT: ['agent-hop-dong', 'contract-agent'], MATERIAL_AGENT: ['agent-vat-tu', 'materials-agent'],
  FINANCE_AGENT: ['agent-ngan-sach', 'budget-agent'], PROCUREMENT_AGENT: ['agent-mua-hang', 'procurement-agent'], SUPPLIER_AGENT: ['agent-nha-cung-cap', 'supplier-agent'],
  FINANCING_AGENT: ['agent-dong-tien', 'cash-flow-agent'],
};
const industrySlugs: Record<IndustryKey, [string, string]> = {
  'general-contractor': ['tong-thau-xay-dung', 'general-contractors'], contractor: ['nha-thau-thi-cong', 'construction-contractors'],
  building: ['xay-dung-dan-dung', 'building-construction'], industrial: ['xay-dung-cong-nghiep', 'industrial-construction'],
  infrastructure: ['ha-tang', 'infrastructure'], mep: ['co-dien-me', 'mep-contractors'], consulting: ['tu-van-quan-ly-du-an', 'consulting-project-management'],
};
const articleSlugs = new Map(articleRecords.map(a => [a.key, [a.vi, a.en] as const]));

export const pages: PageDef[] = [
  { id: 'home', kind: 'home', paths: { vi: '/vi', en: '/en' } },
  { id: 'solutions', kind: 'solutions', paths: { vi: '/vi/giai-phap', en: '/en/solutions' } },
  ...solutionKeys.map(k => ({ id: `solution:${k}`, kind: 'solution' as const, param: k, paths: { vi: `/vi/giai-phap/${solutionSlugs[k][0]}`, en: `/en/solutions/${solutionSlugs[k][1]}` } })),
  { id: 'ai-agents', kind: 'agents', paths: { vi: '/vi/giai-phap/ai/ai-agent', en: '/en/solutions/ai/ai-agents' } },
  ...agentKeys.map(k => ({ id: `agent:${k}`, kind: 'agent' as const, param: k, paths: { vi: `/vi/giai-phap/ai/ai-agent/${agentSlugs[k][0]}`, en: `/en/solutions/ai/ai-agents/${agentSlugs[k][1]}` } })),
  { id: 'industries', kind: 'industries', paths: { vi: '/vi/nganh-nghe', en: '/en/industries' } },
  ...industryKeys.map(k => ({ id: `industry:${k}`, kind: 'industry' as const, param: k, paths: { vi: `/vi/nganh-nghe/${industrySlugs[k][0]}`, en: `/en/industries/${industrySlugs[k][1]}` } })),
  { id: 'platform', kind: 'platform', paths: { vi: '/vi/nen-tang', en: '/en/platform' } },
  { id: 'security', kind: 'security', paths: { vi: '/vi/nen-tang/bao-mat-he-thong', en: '/en/platform/security' } },
  { id: 'architecture', kind: 'architecture', paths: { vi: '/vi/nen-tang/kien-truc-cong-nghe', en: '/en/platform/technology-architecture' } },
  { id: 'pricing', kind: 'pricing', paths: { vi: '/vi/bang-gia', en: '/en/pricing' } },
  { id: 'quote', kind: 'quote', paths: { vi: '/vi/bang-gia/nhan-bao-gia', en: '/en/pricing/request-a-quote' } },
  { id: 'compare', kind: 'compare', paths: { vi: '/vi/so-sanh/conbase-va-excel', en: '/en/compare/conbase-vs-spreadsheets' } },
  { id: 'resources', kind: 'resources', paths: { vi: '/vi/tai-lieu', en: '/en/resources' } },
  { id: 'about', kind: 'about', paths: { vi: '/vi/gioi-thieu', en: '/en/about' } },
  { id: 'consultation', kind: 'consultation', paths: { vi: '/vi/dang-ky-tu-van', en: '/en/request-consultation' } },
  { id: 'demo', kind: 'demo', paths: { vi: '/vi/dat-lich-demo', en: '/en/book-a-demo' } },
  { id: 'thanks', kind: 'thanks', paths: { vi: '/vi/cam-on', en: '/en/thank-you' }, noindex: true },
  { id: 'insights', kind: 'insights', paths: { vi: '/vi/kien-thuc', en: '/en/insights' } },
  ...articleKeys.map(k => ({ id: `article:${k}`, kind: 'article' as const, param: k, paths: { vi: `/vi/kien-thuc/${articleSlugs.get(k)![0]}`, en: `/en/insights/${articleSlugs.get(k)![1]}` } })),
  { id: 'privacy', kind: 'privacy', paths: { vi: '/vi/chinh-sach-bao-mat', en: '/en/privacy-policy' } },
];

const byId = new Map(pages.map(p => [p.id, p]));
export const pathOf = (id: string, locale: Locale): string => {
  const p = byId.get(id);
  if (!p) throw new Error(`Unknown page ${id}`);
  return p.paths[locale];
};
export const pageById = (id: string) => byId.get(id);

/** Normalises a URL path (no trailing slash, no query) and finds its page + locale. */
export function matchPath(pathname: string): { page: PageDef; locale: Locale } | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: byId.get('home')!, locale: 'vi' };
  for (const p of pages) for (const l of locales) if (p.paths[l] === clean) return { page: p, locale: l };
  return undefined;
}

/** Locale of an arbitrary path (for 404 pages): /en/... → en, otherwise vi. */
export const localeOfPath = (pathname: string): Locale => (pathname.startsWith('/en') ? 'en' : 'vi');

/** The equivalent page in the other language; falls back to that language's home when there is none. */
export const alternatePath = (pathname: string, target: Locale): string => {
  const m = matchPath(pathname);
  return m ? m.page.paths[target] : pathOf('home', target);
};
