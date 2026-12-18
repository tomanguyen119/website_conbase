/**
 * ConBase mark exactly as used in the ConBase ERP application (web/public/favicon.svg of the ERP) – shape, proportions
 * and colours unchanged – followed by the CONBASE wordmark. Replace with the official logo files when supplied
 * (see docs/CONFIGURATION.md).
 */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="#2563EB" />
      <path d="M9 22V12l7-4 7 4v10h-4v-6h-6v6z" fill="#fff" />
    </svg>
  );
}

export function Logo({ inverted = false, tagline }: { inverted?: boolean; tagline?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[19px] font-extrabold tracking-[0.06em] ${inverted ? 'text-white' : 'text-brand-800'}`}>CONBASE</span>
        {tagline && <span className={`mt-1 text-[10.5px] font-medium tracking-wide ${inverted ? 'text-white/60' : 'text-ink-soft'}`}>{tagline}</span>}
      </span>
    </span>
  );
}
