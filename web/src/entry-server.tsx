import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { App } from './App';
import { headFor, renderHeadHtml } from './seo/head';
export { pages, locales } from './i18n/routes';

/** Renders one URL to { html, head, lang } for the static prerender step (scripts/prerender.mjs). */
export function render(url: string) {
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  const h = headFor(url);
  return { html, head: renderHeadHtml(h), lang: h.lang };
}
