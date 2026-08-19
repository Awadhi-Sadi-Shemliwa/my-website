import { motion } from 'framer-motion';
import type { Zone } from '../../data/zones';

type Props = {
  zone: Zone;
  near: boolean;
  visited: boolean;
  onEnter: () => void; // enter the zone now
  onSelect: () => void; // drive toward this building (mouse)
};

/** A roadside building with a 3D side-face and a wet-road neon reflection. */
export default function Building({ zone, near, visited, onEnter, onSelect }: Props) {
  const windows = Array.from({ length: 12 });
  const cols = [0, 1, 2];

  return (
    <div
      className="absolute bottom-[150px] flex flex-col items-center"
      style={{ left: zone.x, transform: 'translateX(-50%)' }}
    >
      {/* Floating prompt when the car is close */}
      <motion.button
        onClick={(e) => {
          e.stopPropagation();
          onEnter();
        }}
        initial={false}
        animate={near ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 10, scale: 0.9 }}
        transition={{ duration: 0.25 }}
        style={{ pointerEvents: near ? 'auto' : 'none' }}
        className="mb-3 flex flex-col items-center"
      >
        <span
          className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-black shadow-lg"
          style={{ background: zone.color }}
        >
          ⏎ Enter · {zone.label}
        </span>
        <span className="mt-1 h-3 w-3 rotate-45" style={{ background: zone.color }} />
      </motion.button>

      {/* Signboard */}
      <div
        className="z-10 mb-[-10px] flex items-center gap-2 rounded-lg border px-3 py-1.5 backdrop-blur"
        style={{
          borderColor: zone.color,
          background: 'rgba(8,12,24,0.8)',
          boxShadow: near ? `0 0 28px ${zone.color}` : `0 0 10px ${zone.color}55`,
        }}
      >
        <span className="text-lg">{zone.emoji}</span>
        <div className="leading-tight">
          <div className="text-[12px] font-bold" style={{ color: zone.color }}>
            {zone.label}
          </div>
          <div className="text-[9px] uppercase tracking-wide text-white/50">{zone.sub}</div>
        </div>
        {visited && <span className="ml-1 text-[10px] text-tz-green">✓</span>}
      </div>

      {/* Body + 3D side-face + reflection */}
      <div className="relative" style={{ width: 150, height: zone.height }}>
        {/* 3D right side-face (receding) for depth */}
        <div
          className="absolute left-[150px] top-0 origin-bottom-left"
          style={{
            width: 34,
            height: zone.height,
            transform: 'skewY(28deg)',
            background: 'linear-gradient(90deg, #0a1020, #060a14)',
            borderRight: `1px solid ${zone.color}22`,
          }}
        />
        {/* rooftop slab for depth */}
        <div
          className="absolute -top-2 left-0 origin-bottom"
          style={{
            width: 150,
            height: 10,
            transform: 'skewX(-40deg) translateX(9px)',
            background: '#0c1426',
            boxShadow: `0 0 14px ${zone.color}55`,
          }}
        />

        {/* Front face */}
        <motion.div
          onClick={(e) => {
            e.stopPropagation();
            near ? onEnter() : onSelect();
          }}
          animate={{ filter: near ? 'brightness(1.18)' : 'brightness(0.9)' }}
          className="relative h-full w-full cursor-pointer overflow-hidden rounded-t-xl"
          style={{
            pointerEvents: 'auto',
            background: 'linear-gradient(180deg, #16203a 0%, #0a1120 70%, #070c16 100%)',
            border: `1px solid ${zone.color}44`,
            boxShadow: near
              ? `0 0 50px ${zone.color}77, inset 0 0 34px ${zone.color}22`
              : `inset 0 0 24px rgba(0,0,0,0.6)`,
          }}
        >
          {/* neon roof line */}
          <div className="h-1 w-full" style={{ background: zone.color, boxShadow: `0 0 14px ${zone.color}` }} />

          {/* lit windows */}
          <div className="grid grid-cols-3 gap-2 p-3 pt-4">
            {windows.map((_, i) => (
              <motion.div
                key={i}
                className="h-6 rounded-sm"
                style={{ background: zone.color }}
                animate={{ opacity: near ? [0.25, 0.85, 0.4][i % 3] : 0.12 }}
                transition={{ duration: 1.4, repeat: Infinity, repeatType: 'reverse', delay: (i % 5) * 0.2 }}
              />
            ))}
          </div>

          {/* doorway glow */}
          <div
            className="absolute bottom-0 left-1/2 h-12 w-12 -translate-x-1/2 rounded-t-lg"
            style={{ background: near ? zone.color : `${zone.color}66`, boxShadow: `0 0 20px ${zone.color}` }}
          />
          {/* ambient occlusion at base */}
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/70 to-transparent" />
        </motion.div>

        {/* Wet-road reflection (hangs below onto the asphalt) */}
        <div
          className="pointer-events-none absolute left-0 top-full flex justify-around gap-2 px-3"
          style={{
            width: 150,
            height: Math.min(120, zone.height * 0.5),
            transform: 'scaleY(-1)',
            opacity: near ? 0.32 : 0.16,
            filter: 'blur(3px)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)',
            transition: 'opacity 0.3s',
          }}
        >
          {cols.map((c) => (
            <div
              key={c}
              className="mt-2 w-7 rounded-sm"
              style={{ height: '70%', background: `linear-gradient(${zone.color}, transparent)` }}
            />
          ))}
        </div>
      </div>

      {/* ground contact shadow */}
      <div className="h-3 w-[160px] rounded-[100%] bg-black/60 blur-md" />
    </div>
  );
}
