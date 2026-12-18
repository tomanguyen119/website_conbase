/**
 * Official ConBase logo (brand board supplied by ConBase, 12/2026). The image files are cut directly from the
 * brand board – shape, proportions and colours are not redrawn. Variants:
 *  - conbase-logo*        primary (navy + orange) for light backgrounds
 *  - conbase-logo-white*  reversed (white + orange) for navy backgrounds, as on the brand board
 *  - conbase-mark*        symbol only (favicon, admin)
 */
const RATIO = 301 / 96;

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return <img src="/images/branding/conbase-mark-96.webp" width={96} height={96} alt="" aria-hidden="true" className={className} />;
}

export function Logo({ inverted = false, height = 44, alt = 'ConBase Construction ERP' }: { inverted?: boolean; height?: number; alt?: string }) {
  return (
    <img
      src={inverted ? '/images/branding/conbase-logo-white-96.webp' : '/images/branding/conbase-logo-96.webp'}
      width={Math.round(height * RATIO)} height={height} alt={alt} decoding="async" className="block h-auto max-w-none"
      style={{ height, width: Math.round(height * RATIO) }}
    />
  );
}
