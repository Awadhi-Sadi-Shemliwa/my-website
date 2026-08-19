import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useGame, type ZoneId } from '../../store/useGame';
import { zones } from '../../data/zones';
import { sfx } from '../../lib/sound';
import ZoneContent from './ZoneContent';

export default function ZonePanel({ zone }: { zone: ZoneId }) {
  const closeZone = useGame((s) => s.closeZone);
  const meta = zones.find((z) => z.id === zone)!;

  const close = () => {
    sfx.close();
    closeZone();
  };

  return (
    <motion.div
      className="absolute inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* backdrop */}
      <motion.div
        className="absolute inset-0 bg-ink/80 backdrop-blur-md"
        onClick={close}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      {/* panel */}
      <motion.div
        className="glass-strong scroll-thin relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl"
        initial={{ y: 40, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 30, opacity: 0, scale: 0.97 }}
        transition={{ type: 'spring', damping: 26, stiffness: 240 }}
        style={{ boxShadow: `0 30px 90px -20px ${meta.color}55` }}
      >
        {/* header */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4 backdrop-blur-xl sm:px-7"
          style={{ background: 'rgba(8,12,24,0.7)' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"
              style={{ background: `${meta.color}22`, border: `1px solid ${meta.color}55` }}
            >
              {meta.emoji}
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold leading-none text-white sm:text-2xl">
                {meta.label}
              </h2>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em]" style={{ color: meta.color }}>
                {meta.sub}
              </p>
            </div>
          </div>
          <button
            onClick={close}
            onMouseEnter={() => sfx.hover()}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* body */}
        <div className="px-5 py-6 sm:px-7 sm:py-8">
          <ZoneContent zone={zone} accent={meta.color} />
        </div>

        <div className="px-5 pb-5 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-white/30">
          Press Esc or tap outside to drive on →
        </div>
      </motion.div>
    </motion.div>
  );
}
