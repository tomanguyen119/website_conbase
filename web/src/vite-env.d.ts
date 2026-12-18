/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string; readonly VITE_APP_URL?: string; readonly VITE_API_BASE?: string;
  readonly VITE_CONTACT_PHONE?: string; readonly VITE_CONTACT_EMAIL?: string; readonly VITE_CONTACT_ZALO?: string; readonly VITE_CONTACT_ADDRESS?: string;
  readonly VITE_GTM_ID?: string; readonly VITE_GA4_ID?: string; readonly VITE_META_PIXEL_ID?: string;
}

declare module 'virtual:article-meta' {
  const list: unknown[];
  export default list;
}
