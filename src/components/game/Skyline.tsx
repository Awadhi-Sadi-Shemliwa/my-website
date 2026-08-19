import { useMemo } from 'react';
import { WORLD_WIDTH } from '../../data/zones';

/** A procedurally generated far-background Dar es Salaam skyline silhouette. */
export default function Skyline() {
  const buildings = useMemo(() => {
    const arr: { x: number; w: number; h: number; lit: boolean }[] = [];
    let x = 0;
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    while (x < WORLD_WIDTH) {
      const w = 40 + rnd() * 90;
      const h = 60 + rnd() * 220;
      arr.push({ x, w, h, lit: rnd() > 0.5 });
      x += w + 6;
    }
    return arr;
  }, []);

  return (
    <svg
      width={WORLD_WIDTH}
      height={360}
      className="absolute bottom-[150px] left-0"
      style={{ opacity: 0.55 }}
    >
      {buildings.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={360 - b.h} width={b.w} height={b.h} fill="#0c1426" />
          {/* a few lit windows */}
          {b.lit &&
            Array.from({ length: Math.floor(b.h / 40) }).map((_, r) => (
              <rect
                key={r}
                x={b.x + b.w / 2 - 3}
                y={360 - b.h + 12 + r * 34}
                width={6}
                height={8}
                fill="#3a6ea5"
                opacity={0.6}
              />
            ))}
        </g>
      ))}
      {/* A signature tower (PSPF / landmark vibe) */}
      <rect x={WORLD_WIDTH * 0.46} y={40} width={46} height={320} fill="#0e1830" />
      <polygon
        points={`${WORLD_WIDTH * 0.46},40 ${WORLD_WIDTH * 0.46 + 23},6 ${WORLD_WIDTH * 0.46 + 46},40`}
        fill="#0e1830"
      />
      <circle cx={WORLD_WIDTH * 0.46 + 23} cy={14} r={4} fill="#fcd116" opacity={0.9} />
    </svg>
  );
}
