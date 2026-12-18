import type { ReactNode } from 'react';

/**
 * Two-tone outline icons drawn for the website in the same style as the ConBase brand-board module icons
 * (navy outline + orange accent, round caps, 48×48 grid). Used where the brand board has no icon:
 * the Work, Assets, AI, Accounting, Approvals, Quality & Safety and Portals modules (BIM reuses the BIM agent glyph) and the 13 AI agents. The ConBase logo itself is never redrawn.
 */
const N = '#0A1F5C';
const O = '#F77A00';

export type GlyphName = 'work' | 'assets' | 'ai' | 'accounting' | 'approvals' | 'quality' | 'portals' | 'subcontracts' | 'documents'
  | 'intel' | 'profit' | 'field' | 'bim' | 'benchmark' | 'carbon' | 'tender' | 'contract' | 'material' | 'budget' | 'purchase' | 'supplier' | 'cash';

const glyphs: Record<GlyphName, [navy: ReactNode, orange: ReactNode]> = {
  work: [
    <><rect x="9" y="7" width="30" height="36" rx="4" /><rect x="18" y="4" width="12" height="6" rx="2" /><path d="M26 19h8M26 28h8M26 37h6" /></>,
    <path d="M14 18.5l2.5 2.5 4.5-5M14 27.5l2.5 2.5 4.5-5M14 36.5l2.5 2.5 4.5-5" />,
  ],
  assets: [
    <><rect x="4" y="12" width="24" height="20" rx="2" /><path d="M28 18h8.5l6.5 8v6H28zM31 21v5h7" /></>,
    <><circle cx="12" cy="35" r="4" /><circle cx="36" cy="35" r="4" /><path d="M10 19h10M10 25h6" /></>,
  ],
  ai: [
    <><rect x="9" y="14" width="30" height="24" rx="6" /><path d="M5 23v6M43 23v6M24 14V9" /></>,
    <><circle cx="24" cy="6.5" r="2.5" /><circle cx="18" cy="25" r="2.5" /><circle cx="30" cy="25" r="2.5" /><path d="M19 32h10" /></>,
  ],
  accounting: [
    <><rect x="7" y="5" width="28" height="38" rx="3" /><path d="M14 5v38" /></>,
    <><path d="M20 14h9M20 21h9M20 28h5" /><circle cx="37" cy="35" r="7" /><path d="M37 32v6" /></>,
  ],
  approvals: [
    <><rect x="7" y="4" width="26" height="34" rx="3" /><path d="M13 13h14M13 20h9" /></>,
    <><circle cx="34" cy="34" r="9" /><path d="M30 34l3 3 6-6" /></>,
  ],
  quality: [
    <path d="M5 34h38M9 34c0-9 6.5-16 15-16s15 7 15 16M20 18v-6h8v6" />,
    <path d="M17 41h14M18 27l4 4 8-8" />,
  ],
  portals: [
    <><rect x="4" y="7" width="40" height="34" rx="4" /><path d="M4 15h40" /><circle cx="9.5" cy="11" r="0.6" /></>,
    <path d="M13 24h18l-4-4M35 33H17l4 4" />,
  ],
  subcontracts: [
    <><rect x="17" y="4" width="14" height="11" rx="2" /><rect x="4" y="33" width="14" height="11" rx="2" /><rect x="30" y="33" width="14" height="11" rx="2" /></>,
    <path d="M24 15v9M11 33v-9h26v9" />,
  ],
  documents: [
    <><rect x="11" y="4" width="29" height="36" rx="3" /><path d="M6 11v29a4 4 0 004 4h24" /></>,
    <path d="M17 13h17v19H17zM25.5 13v9H34M17 24h5" />,
  ],
  intel: [
    <><circle cx="24" cy="24" r="6" /><path d="M14 14l5.5 5.5M34 14l-5.5 5.5M14 34l5.5-5.5M34 34l-5.5-5.5" /></>,
    <><circle cx="10.5" cy="10.5" r="4" /><circle cx="37.5" cy="10.5" r="4" /><circle cx="10.5" cy="37.5" r="4" /><circle cx="37.5" cy="37.5" r="4" /></>,
  ],
  profit: [
    <path d="M24 5l15 6v11c0 10-6.5 17-15 21C15.5 39 9 32 9 22V11z" />,
    <path d="M16 29l6-6 4 4 7-8M28 19h5v5" />,
  ],
  field: [
    <path d="M24 6L43 40H5z" />,
    <><path d="M24 18v11" /><circle cx="24" cy="34.5" r="0.8" /></>,
  ],
  bim: [
    <path d="M24 4l17 9.5v21L24 44 7 34.5v-21zM7 13.5L24 23l17-9.5M24 23v21" />,
    <path d="M15.5 18.5v20.5M32.5 18.5v20.5" />,
  ],
  benchmark: [
    <path d="M6 42h36M13 36V26M24 36V18M35 36V23" />,
    <path d="M7 13h34" strokeDasharray="4 4" />,
  ],
  carbon: [
    <path d="M9 39C9 21 21 8 40 8c0 19-12 31-31 31z" />,
    <path d="M9 39l18-18M20 28h7M27 21v7" />,
  ],
  tender: [
    <><path d="M19 4l14 14-8 8-14-14z" /><rect x="6" y="38" width="20" height="5" rx="1.5" /></>,
    <path d="M29 22l13 13" />,
  ],
  contract: [
    <path d="M12 5h17l9 9v29H12zM29 5v9h9M18 20h12M18 27h8" />,
    <path d="M18 37c3-3 5 1 8-2s4 1 6 0" />,
  ],
  material: [
    <path d="M8 23h14v18H8zM26 23h14v18H26zM17 5h14v18H17z" />,
    <path d="M15 23v6M33 23v6M24 5v6" />,
  ],
  budget: [
    <><rect x="11" y="5" width="26" height="38" rx="4" /><rect x="16" y="10" width="16" height="8" rx="1.5" /></>,
    <><circle cx="18" cy="26" r="1" /><circle cx="24" cy="26" r="1" /><circle cx="30" cy="26" r="1" /><circle cx="18" cy="33" r="1" /><circle cx="24" cy="33" r="1" /><path d="M30 31.5v4" /></>,
  ],
  purchase: [
    <path d="M5 8h6l5 22h21l4-15H13" />,
    <><circle cx="19" cy="37" r="3" /><circle cx="34" cy="37" r="3" /><path d="M20 21h13" /></>,
  ],
  supplier: [
    <path d="M5 18L24 7l19 11M9 16v26h30V16" />,
    <path d="M19 42V29h10v13" />,
  ],
  cash: [
    <><rect x="6" y="13" width="34" height="28" rx="4" /><path d="M10 13l18-7 3 7" /></>,
    <><rect x="31" y="22" width="11" height="10" rx="3" /><circle cx="36" cy="27" r="0.8" /></>,
  ],
};

export function BrandGlyph({ name, className = 'h-6 w-6' }: { name: GlyphName; className?: string }) {
  const [navy, orange] = glyphs[name];
  return (
    <svg viewBox="0 0 48 48" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      <g stroke={N}>{navy}</g>
      <g stroke={O}>{orange}</g>
    </svg>
  );
}
