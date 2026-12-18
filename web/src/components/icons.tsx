import { Bot, ListChecks, Truck } from 'lucide-react';
import type { SolutionKey } from '../i18n/routes';

/**
 * Module icons taken from the official ConBase brand board ("Biểu tượng phân hệ").
 * The board has 10 module icons; the website has 13 solutions:
 *  - bidding uses the board's "Thầu phụ & Nhà thầu" icon (estimation keeps "Dự toán & Đấu thầu"),
 *  - finance uses "Kiểm soát Ngân sách",
 *  - ai, work (task management) and assets have no board icon, so they fall back to outline icons in the brand colours
 *    (no new brand icon is invented).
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
  if (k === 'assets') return <Truck className={`text-brand ${className}`} strokeWidth={1.6} aria-hidden="true" />;
  if (k === 'work') return <ListChecks className={`text-brand ${className}`} strokeWidth={1.6} aria-hidden="true" />;
  return <Bot className={`text-brand ${className}`} strokeWidth={1.6} aria-hidden="true" />;
}
