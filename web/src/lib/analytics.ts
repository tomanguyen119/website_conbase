import { site } from '../config/site';

/**
 * Analytics hooks. Scripts are injected ONLY when the matching id is configured through environment variables
 * (VITE_GTM_ID, VITE_GA4_ID, VITE_META_PIXEL_ID). Without ids nothing is loaded and track() is a no-op apart from
 * the in-page dataLayer, so no fake tracking code ever ships.
 */
type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: ((...a: unknown[]) => void) & { q?: unknown[]; loaded?: boolean; version?: string; queue?: unknown[]; callMethod?: unknown; push?: unknown } };

const ids = site.analytics;
export const analyticsEnabled = Boolean(ids.gtmId || ids.ga4Id || ids.metaPixelId);
let started = false;

function addScript(src: string) {
  const s = document.createElement('script');
  s.async = true; s.src = src;
  document.head.appendChild(s);
}

export function initAnalytics() {
  if (started || typeof window === 'undefined' || !analyticsEnabled) return;
  started = true;
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  if (ids.gtmId) {
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(ids.gtmId)}`);
  }
  if (ids.ga4Id) {
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.ga4Id)}`);
    w.gtag = function gtag() { (w.dataLayer as unknown[]).push(arguments); }; // eslint-disable-line prefer-rest-params
    w.gtag('js', new Date());
    w.gtag('config', ids.ga4Id, { send_page_view: false });
  }
  if (ids.metaPixelId) {
    const f = function (...a: unknown[]) { (f.q = f.q || []).push(a); } as NonNullable<W['fbq']>;
    f.loaded = true; f.version = '2.0';
    w.fbq = f;
    addScript('https://connect.facebook.net/en_US/fbevents.js');
    w.fbq('init', ids.metaPixelId);
  }
}

/** Events: page_view, click_consultation, click_demo, click_phone, click_email, click_zalo, view_solution, submit_lead … */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || !analyticsEnabled) return;
  const w = window as W;
  if (ids.gtmId) w.dataLayer?.push({ event, ...params });
  if (ids.ga4Id && w.gtag) w.gtag('event', event, params);
  if (ids.metaPixelId && w.fbq) {
    if (event === 'page_view') w.fbq('track', 'PageView');
    else if (event === 'submit_lead') w.fbq('track', 'Lead', params);
    else w.fbq('trackCustom', event, params);
  }
}
