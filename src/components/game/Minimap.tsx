import { zones, WORLD_WIDTH } from '../../data/zones';
import type { ZoneId } from '../../store/useGame';

type Props = {
  playerX: number;
  visited: Record<string, boolean>;
  onJump: (id: ZoneId) => void;
};

/** Compact route map at the top showing zone progress and the car. */
export default function Minimap({ playerX, visited, onJump }: Props) {
  const pct = (x: number) => `${(x / WORLD_WIDTH) * 100}%`;
  const visitedCount = Object.values(visited).filter(Boolean).length;

  return (
    <div className="glass pointer-events-auto absolute left-1/2 top-4 z-[60] w-[min(92vw,720px)] -translate-x-1/2 rounded-2xl px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-glow/80">
          Dar es Salaam · Awadhi Ave.
        </span>
        <span className="font-mono text-[10px] text-white/60">
          {visitedCount}/{zones.length} explored
        </span>
      </div>

      <div className="relative h-7">
        {/* road line */}
        <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-white/10" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-gradient-to-r from-tz-blue to-glow"
          style={{ width: pct(playerX) }}
        />

        {/* zone dots (tap to fast-travel) */}
        {zones.map((z) => (
          <button
            key={z.id}
            onClick={() => onJump(z.id)}
            title={z.label}
            className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: pct(z.x) }}
          >
            <span
              className="block h-3 w-3 rounded-full border transition group-hover:scale-150"
              style={{
                background: visited[z.id] ? z.color : 'transparent',
                borderColor: z.color,
                boxShadow: `0 0 8px ${z.color}`,
              }}
            />
          </button>
        ))}

        {/* player marker */}
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-sm transition-[left] duration-150"
          style={{ left: pct(playerX) }}
        >
          🚗
        </div>
      </div>
    </div>
  );
}
