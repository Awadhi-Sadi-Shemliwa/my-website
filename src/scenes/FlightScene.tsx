import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import { useGame } from '../store/useGame';
import { profile } from '../data/profile';
import { sfx } from '../lib/sound';

export default function FlightScene() {
  const setPhase = useGame((s) => s.setPhase);

  useEffect(() => {
    const land = setTimeout(() => sfx.land(), 2600);
    const done = setTimeout(() => setPhase('splash'), 4200);
    return () => {
      clearTimeout(land);
      clearTimeout(done);
    };
  }, [setPhase]);

  // streaking speed lines
  const lines = Array.from({ length: 26 });

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Night sky → horizon gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060f] via-[#0a1430] to-[#1a2a4a]" />
      {/* distant city glow (Dar es Salaam at night) */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#ff9a3c]/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(60%_120%_at_50%_100%,rgba(255,180,80,0.45),transparent_70%)]" />

      {/* city light dots on the horizon */}
      <div className="absolute inset-x-0 bottom-10 flex justify-center gap-1 opacity-70">
        {Array.from({ length: 60 }).map((_, i) => (
          <span
            key={i}
            className="h-1 w-1 rounded-full bg-amber-200"
            style={{ opacity: Math.random() * 0.8 + 0.2, marginBottom: Math.random() * 18 }}
          />
        ))}
      </div>

      {/* Speed / cloud streak lines rushing past */}
      {lines.map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-[2px] rounded-full bg-white/40"
          style={{ top: `${(i / lines.length) * 100}%`, left: '-20%', width: `${20 + Math.random() * 30}%` }}
          animate={{ x: ['0vw', '140vw'] }}
          transition={{
            duration: 0.5 + Math.random() * 0.5,
            repeat: Infinity,
            ease: 'linear',
            delay: Math.random(),
          }}
        />
      ))}

      {/* Runway approach lights */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <motion.div
          className="h-40 w-2/3 origin-bottom"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          style={{
            clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
            background:
              'repeating-linear-gradient(to top, rgba(252,209,22,0.0) 0 18px, rgba(252,209,22,0.55) 18px 22px)',
          }}
        />
      </div>

      {/* The airplane: emerges top-left, banks and descends to runway */}
      <motion.div
        className="absolute text-white drop-shadow-[0_0_24px_rgba(120,200,255,0.7)]"
        initial={{ top: '8%', left: '8%', rotate: 35, scale: 1.1 }}
        animate={{
          top: ['8%', '30%', '62%', '74%'],
          left: ['8%', '40%', '52%', '50%'],
          rotate: [35, 18, 8, 2],
          scale: [1.1, 0.9, 0.7, 0.62],
        }}
        transition={{ duration: 3.4, ease: 'easeInOut', times: [0, 0.4, 0.85, 1] }}
      >
        <Plane size={84} className="-rotate-45 fill-white/90" strokeWidth={1} />
      </motion.div>

      {/* HUD caption */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="absolute left-1/2 top-10 -translate-x-1/2 text-center"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-glow/80">
          Inbound · Final approach
        </div>
        <div className="mt-1 font-display text-lg font-medium text-white sm:text-2xl">
          {profile.location.airport}
        </div>
      </motion.div>

      {/* HUD telemetry corner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="glass absolute bottom-6 left-6 rounded-xl px-4 py-3 font-mono text-[10px] text-white/70"
      >
        <div>ALT ↓ 12,000 → 0 ft</div>
        <div>HDG 274° · GS 240kt</div>
        <div className="text-tz-green">● GEAR DOWN · CLEARED TO LAND</div>
      </motion.div>
    </motion.div>
  );
}
