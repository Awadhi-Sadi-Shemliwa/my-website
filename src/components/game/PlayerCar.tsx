import { motion } from 'framer-motion';

type Props = { facing: 'left' | 'right'; moving: boolean };

/** A stylized side-view car the player drives down the street. */
export default function PlayerCar({ facing, moving }: Props) {
  return (
    <div
      className="relative"
      style={{ transform: facing === 'left' ? 'scaleX(-1)' : 'none', width: 150, height: 84 }}
    >
      {/* bobbing body */}
      <motion.div
        animate={moving ? { y: [0, -2, 0, 1, 0] } : { y: 0 }}
        transition={{ duration: 0.4, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0"
      >
        <svg viewBox="0 0 150 84" className="h-full w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)]">
          <defs>
            <linearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5ff0ff" />
              <stop offset="55%" stopColor="#1aa7d6" />
              <stop offset="100%" stopColor="#0d6e96" />
            </linearGradient>
            <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dff7ff" />
              <stop offset="100%" stopColor="#7fc4e8" />
            </linearGradient>
          </defs>

          {/* headlight beam when moving */}
          {moving && (
            <polygon points="138,46 150,34 150,60 138,54" fill="#fff6c2" opacity="0.5" />
          )}

          {/* lower chassis */}
          <rect x="14" y="50" width="120" height="18" rx="8" fill="#0d6e96" />
          {/* main body */}
          <path
            d="M10 52 C 12 40 22 38 34 38 L 50 26 C 56 21 64 19 74 19 L 96 19 C 108 19 116 24 122 34 L 134 40 C 142 42 144 46 144 52 L 144 56 C 144 60 141 62 137 62 L 17 62 C 12 62 9 58 10 52 Z"
            fill="url(#carBody)"
            stroke="#bff3ff"
            strokeWidth="1.5"
          />
          {/* windows */}
          <path d="M54 28 C 58 24 64 23 72 23 L 84 23 L 84 38 L 49 38 Z" fill="url(#glass)" opacity="0.95" />
          <path d="M90 23 L 96 23 C 105 23 111 27 116 35 L 90 35 Z" fill="url(#glass)" opacity="0.95" />
          {/* door line */}
          <line x1="86" y1="38" x2="86" y2="58" stroke="#0a5a7d" strokeWidth="1.5" />
          {/* taillight */}
          <rect x="11" y="44" width="4" height="6" rx="2" fill="#ff5470" />

          {/* wheels (spinning) */}
          <g>
            <circle cx="44" cy="64" r="14" fill="#11151c" stroke="#2a3340" strokeWidth="3" />
            <circle cx="108" cy="64" r="14" fill="#11151c" stroke="#2a3340" strokeWidth="3" />
            <motion.g
              style={{ transformOrigin: '44px 64px' }}
              animate={moving ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 0.45, repeat: Infinity, ease: 'linear' }}
            >
              <rect x="42.5" y="54" width="3" height="20" rx="1.5" fill="#46e6ff" />
              <rect x="34" y="62.5" width="20" height="3" rx="1.5" fill="#46e6ff" />
            </motion.g>
            <motion.g
              style={{ transformOrigin: '108px 64px' }}
              animate={moving ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 0.45, repeat: Infinity, ease: 'linear' }}
            >
              <rect x="106.5" y="54" width="3" height="20" rx="1.5" fill="#46e6ff" />
              <rect x="98" y="62.5" width="20" height="3" rx="1.5" fill="#46e6ff" />
            </motion.g>
          </g>
        </svg>
      </motion.div>

      {/* exhaust puffs */}
      {moving &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-white/40"
            style={{ left: -6, top: 50, width: 10, height: 10 }}
            initial={{ opacity: 0.5, scale: 0.4, x: 0 }}
            animate={{ opacity: 0, scale: 1.4, x: -28 }}
            transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.22, ease: 'easeOut' }}
          />
        ))}
    </div>
  );
}
