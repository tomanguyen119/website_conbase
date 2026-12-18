/**
 * Splits one language's texts into a small "core" that every page needs and "sections" that only some pages need,
 * so a page downloads just its own texts (content/index.ts). Used by:
 * - the Vite plugin in vite.config.ts, which evaluates content/<locale>/index.ts at build time and emits one module per part;
 * - the browser, which loads the core plus the page's sections and merges them with assemble();
 * - the prerender, which renders every page twice (all texts / only what the browser will load) and fails the build
 *   if the two differ, so a missing section can never reach production (entry-server.tsx, scripts/prerender.mjs).
 * Plain data only: no imports from the app, so it runs in Node and in the browser.
 */

export const sectionNames = ['solutions', 'industries', 'agents', 'pricing', 'compare', 'resources', 'tech', 'legal'] as const;
export type Section = (typeof sectionNames)[number];

type Dict = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const pick = (o: Dict, keys: string[]) => Object.fromEntries(keys.filter(k => k in o).map(k => [k, o[k]]));
const mapValues = (o: Dict, f: (v: Dict) => Dict) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));

/** What every page needs: navigation, footer, cards, forms, shot captions, the article list. */
export function coreOf(full: Dict): Dict {
  return {
    ui: full.ui, shots: full.shots, pages: full.pages,
    // Cards, menus and footer: name and one-line description; the page body is in the "solutions" / "industries" section.
    solutions: mapValues(full.solutions, s => pick(s, ['key', 'product', 'name', 'short', 'shots', 'related'])),
    industries: mapValues(full.industries, s => pick(s, ['key', 'name', 'short', 'shot', 'modules'])),
    agents: {
      ...pick(full.agents, ['eyebrow', 'banner', 'detailLabels']),
      groups: full.agents.groups.map((g: Dict) => ({ title: g.title, agents: g.agents.map((a: Dict) => pick(a, ['code', 'icon', 'name'])) })),
    },
    security: pick(full.security, ['eyebrow']), architecture: pick(full.architecture, ['eyebrow']),
    pricing: {}, compare: {}, resources: {}, legal: {},
  };
}

/** One section's full texts, in the shape assemble() merges. */
export function sectionOf(full: Dict, name: Section): Dict {
  return name === 'tech' ? { security: full.security, architecture: full.architecture } : { [name]: full[name] };
}

/** Merges a section into a language's texts in place (the object the pages already hold). Idempotent. */
export function assemble(target: Dict, part: Dict): Dict {
  for (const [k, v] of Object.entries(part)) {
    if (k === 'solutions' || k === 'industries') for (const [key, item] of Object.entries(v as Dict)) target[k][key] = { ...target[k][key], ...item };
    else target[k] = { ...target[k], ...v };
  }
  return target;
}
