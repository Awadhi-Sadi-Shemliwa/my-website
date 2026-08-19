import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/profile';

// Awadhi's own live project screenshots, straight from the project list so the
// mosaic can never drift out of sync with the work section.
const projectShots = projects.map((p) => p.shot);

// One tile per project — no duplicates, and each shot gets the largest tile the
// card can give it. Two columns keeps the tiles landscape, which is what the
// 1440×630 screenshots actually are; a 4-wide grid cropped them to slivers.
const squareData = projectShots.map((src, i) => ({ id: i + 1, src }));
const ROWS = Math.ceil(squareData.length / 2);

type Square = (typeof squareData)[number];

const shuffle = (array: Square[]) => {
  let current = array.length;
  while (current !== 0) {
    const rand = Math.floor(Math.random() * current);
    current--;
    [array[current], array[rand]] = [array[rand], array[current]];
  }
  return array;
};

const generateSquares = () =>
  shuffle([...squareData]).map((sq) => (
    <motion.div
      key={sq.id}
      layout
      transition={{ duration: 1.5, type: 'spring' }}
      className="h-full w-full rounded-md bg-muted"
      style={{ backgroundImage: `url(${sq.src})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    />
  ));

/** Auto-shuffling image mosaic with a Tanzanian-flag duotone overlay. */
export function ShuffleGrid() {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [squares, setSquares] = useState(generateSquares);

  useEffect(() => {
    const run = () => {
      setSquares(generateSquares());
      timeoutRef.current = setTimeout(run, 3200);
    };
    timeoutRef.current = setTimeout(run, 3200);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div
        className="grid h-full grid-cols-2 gap-1.5"
        style={{ gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))` }}
      >
        {squares}
      </div>
      {/* light flag tint to unify the mosaic while keeping the work recognizable */}
      <div
        className="pointer-events-none absolute inset-0 rounded-md mix-blend-soft-light"
        style={{ background: 'linear-gradient(135deg, rgba(30,181,58,0.5), rgba(0,163,221,0.4) 60%, rgba(252,209,22,0.35))' }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 rounded-b-md bg-gradient-to-t from-ink/70 to-transparent" />
    </div>
  );
}
