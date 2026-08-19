import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * The mission loader. With `onDone` it drives the simulator's first phase; with
 * no callback it's just an animated <Suspense> fallback that never advances.
 */
export default function BootLoader({ onDone }: { onDone?: () => void }) {
  const [pct, setPct] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let raf = 0;
    let finish: ReturnType<typeof setTimeout>;
    let v = 0;
    const tick = () => {
      v += Math.random() * 4 + 1.5;
      const next = Math.min(100, v);
      setPct(next);
      if (next < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        finish = setTimeout(() => doneRef.current?.(), 650);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(finish);
    };
  }, []);

  return (
    <motion.div
      className="aurora vignette scanlines absolute inset-0 flex flex-col items-center justify-center bg-ink"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="mb-6 h-14 w-32 animate-floaty">
          <div className="relative h-full w-full">
            <div className="absolute inset-0 rounded-full bg-glow/20 blur-2xl" />
            <img src="/logo-mark.webp" alt="logo" className="relative h-full w-full object-contain" />
          </div>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          AWADHI<span className="text-glow"> ZONE</span>
        </h1>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.35em] text-white/45">
          Calibrating orbit · loading mission
        </p>

        <div className="mt-8 h-1.5 w-64 overflow-hidden rounded-full bg-white/10 sm:w-80">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-tz-blue via-glow to-tz-green"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-3 font-mono text-xs text-white/55">{Math.floor(pct)}%</div>
      </motion.div>

      <div className="absolute bottom-6 font-mono text-[10px] uppercase tracking-[0.3em] text-white/30">
        Dar es Salaam · Tanzania · 🇹🇿
      </div>
    </motion.div>
  );
}
