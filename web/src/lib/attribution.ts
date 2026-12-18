/** First-touch marketing attribution, kept in sessionStorage (no cookies, no personal data). */
export interface Attribution {
  utmSource?: string; utmMedium?: string; utmCampaign?: string; utmTerm?: string; utmContent?: string;
  referrer?: string; landingPage?: string;
}
const KEY = 'cb_attr';

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  try {
    const q = new URLSearchParams(window.location.search);
    const fromUrl: Attribution = {
      utmSource: q.get('utm_source') ?? undefined, utmMedium: q.get('utm_medium') ?? undefined, utmCampaign: q.get('utm_campaign') ?? undefined,
      utmTerm: q.get('utm_term') ?? undefined, utmContent: q.get('utm_content') ?? undefined,
    };
    const existing = sessionStorage.getItem(KEY);
    if (existing && !fromUrl.utmSource) return;
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined;
    const value: Attribution = { ...fromUrl, referrer: ref, landingPage: window.location.pathname };
    sessionStorage.setItem(KEY, JSON.stringify(value));
  } catch { /* storage blocked – attribution is optional */ }
}

export function readAttribution(): Attribution {
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}') as Attribution; } catch { return {}; }
}
