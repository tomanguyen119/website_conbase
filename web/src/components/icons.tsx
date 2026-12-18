import { Bot, Boxes, Calculator, ChartColumn, FileSignature, Gavel, HardHat, Landmark, LayoutDashboard, ShoppingCart, Wallet, type LucideIcon } from 'lucide-react';
import type { SolutionKey } from '../i18n/routes';

const map: Record<SolutionKey, LucideIcon> = {
  bidding: Gavel, estimation: Calculator, project: LayoutDashboard, construction: HardHat, procurement: ShoppingCart, materials: Boxes,
  contracts: FileSignature, cost: Wallet, finance: Landmark, reporting: ChartColumn, ai: Bot,
};
export function SolutionIcon({ k, className }: { k: SolutionKey; className?: string }) {
  const I = map[k];
  return <I className={className} aria-hidden="true" />;
}
