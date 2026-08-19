import { useEffect, useState } from 'react';

type Props = { value: number; duration?: number; suffix?: string };

/** Counts up from 0 to `value` on mount (StrictMode-safe). */
export default function Counter({ value, duration = 1400, suffix = '' }: Props) {
  const [n, setN] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setN(Math.round(eased * value));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span>
      {n}
      {suffix}
    </span>
  );
}
