import type { ServicePlan } from '../../data/profile';
import { cn } from '@/lib/utils';

type Tone = 'page' | 'overlay';

/** Box metrics of the headline price. Shared so ladders and quote-only cards line up. */
const HEADLINE = 'whitespace-nowrap rounded-xl border px-2.5 py-1 font-display text-3xl font-bold';
const LABEL = 'mt-1 whitespace-nowrap text-[9px] uppercase tracking-wide';

/**
 * A three-rung price ladder. The middle rung is the price we actually sell, so it
 * gets the pill, the weight and the accent — the two flanking numbers exist to give
 * it something to be judged against.
 */
export function PriceLadder({
  plans,
  tone = 'page',
  accent,
}: {
  plans: ServicePlan[];
  tone?: Tone;
  accent?: string;
}) {
  const overlay = tone === 'overlay';

  return (
    <div className="flex items-end justify-between gap-1 tabular-nums">
      {plans.map((p, i) => {
        const mid = i === 1;
        return (
          <div key={p.label} className="flex min-w-0 flex-col items-center">
            <div
              className={cn(
                mid
                  ? cn(HEADLINE, overlay ? 'text-white' : 'border-tz-green/35 bg-tz-green/10 text-foreground')
                  : cn(
                      'whitespace-nowrap font-display text-xs font-semibold',
                      overlay ? 'text-white/35' : 'text-muted-foreground/45'
                    )
              )}
              style={
                mid && overlay && accent
                  ? { borderColor: `${accent}55`, background: `${accent}1f` }
                  : undefined
              }
            >
              {p.price}
            </div>
            <div
              className={cn(
                LABEL,
                mid
                  ? overlay
                    ? undefined
                    : 'text-tz-green'
                  : overlay
                    ? 'text-white/30'
                    : 'text-muted-foreground/40'
              )}
              style={mid && overlay && accent ? { color: accent } : undefined}
            >
              {p.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * A quote-only headline. Borrows the ladder's box metrics — transparent border, negative
 * margin to cancel the pill's padding — so its card's feature list stays on the same
 * baseline as the laddered cards beside it.
 */
export function PriceSolo({ price, tone = 'page' }: { price: string; tone?: Tone }) {
  const overlay = tone === 'overlay';
  return (
    <div className="flex flex-col items-start">
      <div className={cn(HEADLINE, '-ml-2.5 border-transparent', overlay ? 'text-white' : 'text-foreground')}>
        {price}
      </div>
      <div className={cn(LABEL, 'opacity-0')} aria-hidden>
        &nbsp;
      </div>
    </div>
  );
}
