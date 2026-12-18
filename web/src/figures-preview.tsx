// Development-only: draws every article figure so scripts/render-article-figures.mjs can screenshot them.
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './index.css';
import { Diagram } from './components/diagrams/Diagram';
import type { FigureSpec } from './components/diagrams/types';
import type { ArticleRecord } from './content/articles';

const files = import.meta.glob<ArticleRecord>('./content/articles/*.json', { eager: true, import: 'default' });
const only = new URLSearchParams(location.search).get('key');
const items: { key: string; locale: 'vi' | 'en'; spec: FigureSpec }[] = [];
for (const a of Object.values(files)) {
  if (only && a.key !== only) continue;
  for (const locale of ['vi', 'en'] as const) {
    for (const b of a[locale].body) if (b.type === 'figure' && b.figure) items.push({ key: a.key, locale, spec: b.figure });
  }
}

createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 24, width: 'fit-content' }}>
    {items.map(i => (
      <div key={`${i.key}-${i.spec.id}-${i.locale}`} data-shot={`${i.key}|${i.spec.id}|${i.locale}`} style={{ width: 880 }}>
        <Diagram spec={i.spec} locale={i.locale} />
      </div>
    ))}
  </div>,
);
(window as unknown as { __figuresReady: number }).__figuresReady = items.length;
