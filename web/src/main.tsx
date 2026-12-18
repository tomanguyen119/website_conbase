import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './assets/fonts/fonts.css';
import './index.css';
import { App } from './App';
import { initAnalytics } from './lib/analytics';
import { captureAttribution } from './lib/attribution';
import { localeOfPath, matchPath } from './i18n/routes';
import { loadContent, sectionsFor } from './content';
import { loadArticleBody } from './content/articles';
import { loadPage } from './pages/registry';

captureAttribution();
initAnalytics();

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
// The page's language texts and, on an article page, its (code-split) body are loaded before hydration,
// so the client renders the same markup as the prerender. The HTML is already on screen meanwhile.
const m = matchPath(window.location.pathname);
const current = m?.page;
const ready = Promise.all([
  loadContent(m?.locale ?? localeOfPath(window.location.pathname), sectionsFor(current?.kind)),
  current?.kind === 'article' && current.param ? loadArticleBody(current.param) : Promise.resolve(),
  loadPage(current?.kind),
]);
void ready.finally(() => {
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
  performance.mark('conbase:hydrated'); // measured by e2e/run-all.mjs (performance suite)
});
