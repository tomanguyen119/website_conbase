import { BrandGlyph, type GlyphName } from './brandGlyphs';
import type { SolutionKey } from '../i18n/routes';

/**
 * Module icons taken from the official ConBase brand board ("Biểu tượng phân hệ").
 * The board has 10 module icons; the website has 21 solutions:
 *  - bidding uses the board's "Thầu phụ & Nhà thầu" icon (estimation keeps "Dự toán & Đấu thầu"),
 *  - finance uses "Kiểm soát Ngân sách",
 *  - ai, work (task management), assets, quality, bim, documents, subcontracts, approvals, accounting, portals and carbon have no board icon: they use website-drawn two-tone glyphs in the same
 *    navy + orange outline style (see brandGlyphs.tsx).
 */
const brandIcons: Partial<Record<SolutionKey, string>> = {
  project: 'project', estimation: 'estimation', procurement: 'procurement', construction: 'construction',
  cost: 'cost', finance: 'finance', contracts: 'contracts', materials: 'materials', bidding: 'bidding', reporting: 'reporting',
};

const glyphFor: Partial<Record<SolutionKey, GlyphName>> = {
  work: 'work', assets: 'assets', ai: 'ai', quality: 'quality', bim: 'bim', approvals: 'approvals', accounting: 'accounting', portals: 'portals', carbon: 'carbon', subcontracts: 'subcontracts', documents: 'documents',
};

export function SolutionIcon({ k, className = 'h-6 w-6' }: { k: SolutionKey; className?: string }) {
  const file = brandIcons[k];
  if (file) {
    return <img src={`/images/branding/modules/${file}.webp`} width={48} height={48} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`object-contain ${className}`} />;
  }
  return <BrandGlyph name={glyphFor[k] ?? 'ai'} className={className} />;
}
