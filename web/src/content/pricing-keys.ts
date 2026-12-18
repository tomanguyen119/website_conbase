// Package keys and types, kept out of the per-language content chunks so pages can import them cheaply.
export type PackageKey = 'standard' | 'professional' | 'enterprise' | 'corporate';
export const packageKeys: PackageKey[] = ['standard', 'professional', 'enterprise', 'corporate'];
export type ScopeNote = 'live' | 'roadmap' | 'service';
export interface PackageItem { text: string; note?: ScopeNote }
export interface PackageContent { name: string; tagline: string; audience: string; includesPrev?: string; items: PackageItem[]; cta: string; recommended?: boolean }
