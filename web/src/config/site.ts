/**
 * Site-wide configuration. Analytics ids come ONLY from build-time environment variables (see .env.example); when one is
 * missing the script is not rendered – the website never ships an invented tracking id. Phone and e-mail default to the
 * official ConBase contact given by the company (VITE_CONTACT_* overrides them); Zalo and address stay env-only.
 */
const env = import.meta.env;
const clean = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
/** Official contact provided by Công ty TNHH Công nghệ xFlow (December 2026). */
const OFFICIAL = { phone: '0988 849 119', email: 'danh.nguyen@hronline.vn' };

export const site = {
  url: (clean(env.VITE_SITE_URL) ?? 'https://www.conbase.vn').replace(/\/$/, ''),
  appUrl: clean(env.VITE_APP_URL), // ERP sign-in (e.g. https://app.conbase.vn) – optional
  brand: 'ConBase',
  fullName: 'ConBase Construction ERP',
  developer: 'xFlow AI',
  /** The legal entity behind ConBase / xFlow AI (business registration). */
  legalEntity: { name: 'Công ty TNHH Công nghệ xFlow', nameEn: 'xFlow Technology Company Limited', taxId: '0319263941', addressCountry: 'VN', addressLocality: 'Thành phố Hồ Chí Minh', streetAddress: 'Số 19, Đường số 32, Khu đô thị Rio Vista, Phường Phước Long' },
  contact: {
    phone: clean(env.VITE_CONTACT_PHONE) ?? OFFICIAL.phone, // display form, e.g. "0901 234 567"
    email: clean(env.VITE_CONTACT_EMAIL) ?? OFFICIAL.email,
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
