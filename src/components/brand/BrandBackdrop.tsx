import { profile } from '../../data/profile';

type Props = {
  /** 'ambient' = subtle scrolling names, 'full' = richer, 'logo' = logo+stripe only */
  variant?: 'ambient' | 'full' | 'logo';
};

/**
 * A branded background layer: a giant faint logo + the name "AWADHI SHEMLIWA"
 * scrolling as a watermark, in Tanzanian-flag tints. So the world always knows
 * whose universe this is.
 */
export default function BrandBackdrop({ variant = 'ambient' }: Props) {
  const rows = variant === 'full' ? 6 : 3;
  // The watermark needs far less ink on a light ground than on black, so the
  // strength comes from a theme token rather than a constant.
  const baseOpacity =
    variant === 'full'
      ? 'calc(var(--watermark-opacity) * 1.4)'
      : 'var(--watermark-opacity)';
  const flag = ['var(--tz-green)', 'var(--tz-blue)', 'var(--tz-yellow)'];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* huge centered logo watermark */}
      <img
        src="/logo-mark.webp"
        alt=""
        className="absolute left-1/2 top-1/2 w-[min(48vw,440px)] -translate-x-1/2 -translate-y-1/2 object-contain"
        style={{ opacity: 'var(--watermark-logo-opacity)', filter: 'grayscale(0.2) var(--logo-filter)' }}
      />

      {/* scrolling name rows (skipped in logo-only mode to avoid clashing
          with a foreground giant-name hero) */}
      {variant !== 'logo' && (
      <div className="absolute inset-0 flex flex-col justify-center gap-2">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="flex whitespace-nowrap"
            style={{
              animation: `bdScroll ${44 + r * 7}s linear infinite`,
              animationDirection: r % 2 ? 'reverse' : 'normal',
              opacity: baseOpacity,
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="font-display text-[14vw] font-bold uppercase leading-none tracking-tighter"
                style={{
                  color: flag[(r + i) % 3],
                  WebkitTextStroke: '1px hsl(var(--foreground) / 0.06)',
                  paddingRight: '0.3em',
                }}
              >
                {profile.name}&nbsp;<span style={{ color: 'var(--tz-yellow)' }}>•</span>&nbsp;
              </span>
            ))}
          </div>
        ))}
      </div>
      )}

      {/* flag accent stripe */}
      <div className="tz-flag-bar absolute inset-x-0 top-0 h-[3px] opacity-50" />

      <style>{`@keyframes bdScroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}
