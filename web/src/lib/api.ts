import type { Attribution } from './attribution';

export interface LeadPayload extends Attribution {
  type: 'CONSULTATION' | 'DEMO' | 'QUOTE' | 'CALLBACK' | 'RESOURCE';
  fullName: string; companyName?: string; jobTitle?: string; phone?: string; email?: string;
  industry?: string; companySize?: string; activeProjects?: string; modules?: string[];
  requirements?: string; contactTime?: string; preferredDate?: string; resource?: string;
  consent: boolean; consentVersion: string; locale: 'vi' | 'en'; sourcePage: string;
  website: string; // honeypot – must stay empty
  elapsedMs: number; // time spent on the form (anti-bot)
  package?: string; legalEntities?: string; leadSource: 'WEBSITE' | 'PRICING_PAGE';
}
export type LeadResult = { ok: true; code: string } | { ok: false; kind: 'validation' | 'rateLimited' | 'server' | 'network'; fields?: Record<string, string> };

const base = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? '';

export async function submitLead(p: LeadPayload): Promise<LeadResult> {
  let res: Response;
  try {
    res = await fetch(`${base}/api/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'conbase-web' }, body: JSON.stringify(p) });
  } catch { return { ok: false, kind: 'network' }; }
  if (res.status === 429) return { ok: false, kind: 'rateLimited' };
  let body: { success?: boolean; data?: { code: string }; errors?: Record<string, string> } = {};
  try { body = await res.json(); } catch { /* ignore */ }
  if (res.ok && body.success && body.data?.code) return { ok: true, code: body.data.code };
  if (res.status === 400) return { ok: false, kind: 'validation', fields: body.errors };
  return { ok: false, kind: 'server' };
}
