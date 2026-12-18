import type { AgentIcon } from '../content/vi/agents';
import { BrandGlyph } from './brandGlyphs';

/** One brand glyph per AI agent (menu, agent pages). Lives outside pages/Agents.tsx so the header does not pull that page in. */
type GlyphIcon = (p: { className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }) => JSX.Element;
const glyph = (n: AgentIcon): GlyphIcon => function AgentGlyph({ className }) { return <BrandGlyph name={n} className={className} />; };
export const agentIcons: Record<AgentIcon, GlyphIcon> = {
  intel: glyph('intel'), profit: glyph('profit'), field: glyph('field'), bim: glyph('bim'), benchmark: glyph('benchmark'), carbon: glyph('carbon'), tender: glyph('tender'),
  contract: glyph('contract'), material: glyph('material'), budget: glyph('budget'), purchase: glyph('purchase'), supplier: glyph('supplier'), cash: glyph('cash'),
};
