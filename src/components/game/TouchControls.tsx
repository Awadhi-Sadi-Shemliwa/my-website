import { ChevronLeft, ChevronRight, CornerDownLeft } from 'lucide-react';

type Props = {
  onHold: (dir: 'left' | 'right' | null) => void;
  onAction: () => void;
  canAction: boolean;
};

/** On-screen driving pad for touch devices. */
export default function TouchControls({ onHold, onAction, canAction }: Props) {
  const press = (dir: 'left' | 'right') => (e: React.PointerEvent) => {
    e.preventDefault();
    onHold(dir);
  };
  const release = (e: React.PointerEvent) => {
    e.preventDefault();
    onHold(null);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[60] flex items-end justify-between px-4 sm:hidden">
      <div className="pointer-events-auto flex gap-3">
        <button
          onPointerDown={press('left')}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          className="glass flex h-16 w-16 items-center justify-center rounded-2xl text-white active:scale-90"
          aria-label="Drive left"
        >
          <ChevronLeft size={30} />
        </button>
        <button
          onPointerDown={press('right')}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          className="glass flex h-16 w-16 items-center justify-center rounded-2xl text-white active:scale-90"
          aria-label="Drive right"
        >
          <ChevronRight size={30} />
        </button>
      </div>

      <button
        onClick={onAction}
        disabled={!canAction}
        className={`pointer-events-auto flex h-16 w-16 items-center justify-center rounded-full text-sm font-bold transition active:scale-90 ${
          canAction ? 'bg-glow text-ink shadow-glow' : 'glass text-white/30'
        }`}
        aria-label="Enter zone"
      >
        <CornerDownLeft size={26} />
      </button>
    </div>
  );
}
