/**
 * Site-wide configuration. Contact details and analytics ids come ONLY from build-time environment variables
 * (see .env.example). When a value is missing the matching button / script is simply not rendered:
 * the website never shows an invented phone number, e-mail or tracking id.
 */
const env = import.meta.env;
const clean = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

export const site = {
  url: (clean(env.VITE_SITE_URL) ?? 'https://www.conbase.vn').replace(/\/$/, ''),
  appUrl: clean(env.VITE_APP_URL), // ERP sign-in (e.g. https://app.conbase.vn) – optional
  brand: 'ConBase',
  fullName: 'ConBase Construction ERP',
  developer: 'xFlow AI',
  /** The legal entity behind ConBase / xFlow AI (business registration). */
  legalEntity: { name: 'Công ty TNHH Công nghệ xFlow', nameEn: 'xFlow Technology Company Limited', taxId: '0319263941', addressCountry: 'VN', addressLocality: 'Thành phố Hồ Chí Minh', streetAddress: 'Số 19, Đường số 32, Khu đô thị Rio Vista, Phường Phước Long' },
  contact: {
    phone: clean(env.VITE_CONTACT_PHONE), // display form, e.g. "0901 234 567"
    email: clean(env.VITE_CONTACT_EMAIL),
    zalo: clean(env.VITE_CONTACT_ZALO), // phone number or full https://zalo.me/... link
    address: clean(env.VITE_CONTACT_ADDRESS),
  },
  analytics: {
    gtmId: clean(env.VITE_GTM_ID),
    ga4Id: clean(env.VITE_GA4_ID),
    metaPixelId: clean(env.VITE_META_PIXEL_ID),
  },
  /** Version of the privacy / consent text shown on the lead form; stored with every lead. */
  consentVersion: '2026-12-v2',
};

export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`;
export const zaloHref = (z: string) => (z.startsWith('http') ? z : `https://zalo.me/${z.replace(/[^\d]/g, '')}`);
