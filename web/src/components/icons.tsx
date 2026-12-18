import { Bot } from 'lucide-react';
import type { SolutionKey } from '../i18n/routes';

/**
 * Module icons taken from the official ConBase brand board ("Biểu tượng phân hệ").
 * The board has 10 module icons; the website has 11 solutions:
 *  - bidding uses the board's "Thầu phụ & Nhà thầu" icon (estimation keeps "Dự toán & Đấu thầu"),
 *  - finance uses "Kiểm soát Ngân sách",
 *  - ai has no board icon, so it falls back to an outline icon in the brand colours.
 */
const brandIcons: Partial<Record<SolutionKey, string>> = {
  project: 'project', estimation: 'estimation', procurement: 'procurement', construction: 'construction',
  cost: 'cost', finance: 'finance', contracts: 'contracts', materials: 'materials', bidding: 'bidding', reporting: 'reporting',
};

export function SolutionIcon({ k, className = 'h-6 w-6' }: { k: SolutionKey; className?: string }) {
  const file = brandIcons[k];
  if (file) {
    return <img src={`/images/branding/modules/${file}.webp`} width={48} height={48} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`object-contain ${className}`} />;
  }
  return <Bot className={`text-brand ${className}`} strokeWidth={1.6} aria-hidden="true" />;
}
