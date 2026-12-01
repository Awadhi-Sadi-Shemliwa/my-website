import { useState } from 'react';

/**
 * The profile photo. Drop your LinkedIn photo at /public/me.webp (square-ish,
 * ~600px) and it appears here; until then an "AS" monogram holds the place so
 * nothing 404s or jumps.
 */
export function Avatar({ size = 168, className = '' }: { size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`neu relative shrink-0 overflow-hidden rounded-full p-2 ${className}`}
      style={{ width: size, height: size }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-secondary">
        {failed ? (
          <div
            className="flex h-full w-full items-center justify-center font-display font-bold tracking-tight text-foreground/80"
            style={{ fontSize: size * 0.34, background: 'linear-gradient(145deg, hsl(var(--secondary)), hsl(var(--muted)))' }}
          >
            AS
          </div>
        ) : (
          <img
            src="/me.webp"
            alt="Awadhi Shemliwa"
            width={size}
            height={size}
            fetchPriority="high"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    </div>
  );
}
