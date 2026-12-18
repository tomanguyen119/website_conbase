/**
 * Concept diagrams used as article illustrations. They are drawn from data (no fake product UI):
 * the same spec is rendered to WebP by scripts/render-article-figures.mjs and shown on the site as <img>.
 */
export interface FlowStep { label: string; detail?: string }
export interface TreeChild { label: string; children?: string[] }
export interface MatrixRow { label: string; cells: string[] }
export interface CompareSide { title: string; items: string[] }
export interface BarItem { label: string; value: number; tone?: 'base' | 'accent' | 'muted' }

interface Base { id: string; title: string; caption: string; alt: string; note?: string }
export type FigureSpec = Base & (
  | { kind: 'flow'; steps: FlowStep[]; highlight?: number }
  | { kind: 'tree'; root: string; children: TreeChild[] }
  | { kind: 'matrix'; corner?: string; columns: string[]; rows: MatrixRow[] }
  | { kind: 'compare'; left: CompareSide; right: CompareSide }
  | { kind: 'bars'; unit: string; items: BarItem[] }
  | { kind: 'stack'; layers: FlowStep[] }
);
export type FigureKind = FigureSpec['kind'];

/** Limits that keep every diagram readable at 880 px (checked by scripts/validate-articles.mjs). */
export const figureLimits = {
  title: 70, caption: 220, alt: 260, note: 90, label: 34, detail: 80, cell: 34,
  flow: [3, 6], tree: [2, 5], treeLeaves: 4, matrixCols: [2, 5], matrixRows: [2, 6], compare: [2, 5], bars: [2, 6], stack: [2, 5],
} as const;

/** Rendered image: 1760 px wide (2× the 880 px drawing); `small` = 880 px. */
export const figureImagePath = (articleKey: string, id: string, locale: string, small = false) =>
  `/images/articles/${articleKey}-${id}-${locale}${small ? '-880' : ''}.webp`;
