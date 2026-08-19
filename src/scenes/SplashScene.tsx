import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { sfx } from '../lib/sound';

export default function SplashScene({ onEnter }: { onEnter: () => void }) {
  const go = () => {
    sfx.honk();
    onEnter();
  };

  return (
    <motion.div
      className="aurora vignette scanlines absolute inset-0 flex flex-col items-center justify-center bg-ink text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.6 }}
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-30" />

      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: 'backOut' }}
        className="chip mb-6"
      >
        🛬 Touchdown · Welcome to Tanzania
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="px-4 font-display text-[10vw] font-semibold leading-[1.05] tracking-tight text-white sm:px-6 sm:text-6xl lg:text-7xl"
      >
        Now entering the
        <br />
        <span className="shimmer-text">AWADHI ZONE</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7 }}
        className="mt-5 max-w-xl px-6 text-[15px] leading-relaxed text-white/65 sm:mt-6 sm:px-8 sm:text-lg"
      >
        Buckle your seatbelts and enjoy the journey. You're stepping into the world of Awadhi —{' '}
        <span className="text-glow">projects, passions, and the craft behind the code</span> — with
        an interactive game tucked inside whenever you want to play.
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.6 }}
        onClick={go}
        onMouseEnter={() => sfx.hover()}
        className="group mt-8 flex items-center gap-2.5 rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-ink transition hover:scale-[1.04] hover:shadow-glow active:scale-95 sm:mt-10 sm:gap-3 sm:px-7 sm:py-4 sm:text-base"
      >
        <Sparkles size={20} className="transition group-hover:rotate-12" />
        Enter the Awadhi Zone
        <ArrowRight size={18} className="transition group-hover:translate-x-1" />
      </motion.button>
    </motion.div>
  );
}
