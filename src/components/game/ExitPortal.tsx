import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { EXIT_X } from '../../data/zones';

type Props = {
  near: boolean;
  unlocked: boolean;
  visitedCount: number;
  total: number;
  onExit: () => void;
  onSelect: () => void;
};

/** Glowing gate at the end of the street. Unlocks after every stop is explored. */
export default function ExitPortal({ near, unlocked, visitedCount, total, onExit, onSelect }: Props) {
  const color = unlocked ? '#46e6ff' : '#5b6b86';

  return (
    <div
      className="absolute bottom-[150px] flex flex-col items-center"
      style={{ left: EXIT_X, transform: 'translateX(-50%)' }}
    >
      {/* prompt */}
      <motion.button
        onClick={(e) => {
          e.stopPropagation();
          unlocked ? onExit() : onSelect();
        }}
        initial={false}
        animate={near ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        style={{ pointerEvents: near ? 'auto' : 'none' }}
        className="mb-3 flex flex-col items-center"
      >
        <span
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold shadow-lg"
          style={{ background: unlocked ? color : 'rgba(20,28,44,0.9)', color: unlocked ? '#000' : '#9fb0cc' }}
        >
          {unlocked ? '⏎ Exit gate → Dashboard' : (
            <>
              <Lock size={12} /> Explore all stops · {visitedCount}/{total}
            </>
          )}
        </span>
        <span className="mt-1 h-3 w-3 rotate-45" style={{ background: unlocked ? color : 'rgba(20,28,44,0.9)' }} />
      </motion.button>

      {/* The gate */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          unlocked ? (near ? onExit() : onSelect()) : onSelect();
        }}
        className="relative flex cursor-pointer items-end justify-center"
        style={{ width: 200, height: 300, pointerEvents: 'auto' }}
      >
        {/* pillars */}
        <div className="absolute bottom-0 left-0 h-full w-8 rounded-t" style={{ background: 'linear-gradient(180deg,#16203a,#0a1120)', boxShadow: `0 0 18px ${color}66` }} />
        <div className="absolute bottom-0 right-0 h-full w-8 rounded-t" style={{ background: 'linear-gradient(180deg,#16203a,#0a1120)', boxShadow: `0 0 18px ${color}66` }} />
        {/* lintel / arch sign */}
        <div
          className="absolute left-0 right-0 top-0 flex h-12 items-center justify-center rounded-t-xl text-[11px] font-bold uppercase tracking-[0.2em]"
          style={{ background: 'linear-gradient(180deg,#16203a,#0a1120)', color, border: `1px solid ${color}55`, boxShadow: `0 0 24px ${color}55` }}
        >
          AWADHI · GATE
        </div>

        {/* swirling portal */}
        <motion.div
          className="mb-2 h-[210px] w-[150px] overflow-hidden rounded-t-[80px]"
          style={{ filter: unlocked ? 'none' : 'grayscale(0.7) brightness(0.6)' }}
          animate={unlocked ? { boxShadow: [`0 0 30px ${color}55`, `0 0 70px ${color}aa`, `0 0 30px ${color}55`] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="h-full w-full"
            style={{
              background: `repeating-radial-gradient(circle at 50% 100%, ${color}55 0px, transparent 14px, ${color}33 28px)`,
            }}
            animate={unlocked ? { backgroundPositionY: ['0px', '40px'] } : {}}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>

        {/* light beam from the gate */}
        {unlocked && (
          <motion.div
            className="absolute bottom-0 left-1/2 -z-10 h-[260px] w-[180px] -translate-x-1/2"
            style={{ background: `radial-gradient(50% 80% at 50% 100%, ${color}55, transparent 70%)` }}
            animate={{ opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>

      <div className="h-3 w-[200px] rounded-[100%] bg-black/60 blur-md" />
    </div>
  );
}
