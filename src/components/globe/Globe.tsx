import { useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react';
import { createEarthGlobe, type EarthGlobeHandle, type GlobeView } from './earth-globe';
import { sfx } from '../../lib/sound';

type Props = {
  onReady?: () => void;
  onEnter?: () => void;
  /** 'day' = blue-marble satellite imagery · 'night' = city-lights view */
  view?: GlobeView;
};

/**
 * Mounts the vanilla WebGPU earth (see `earth-globe.ts`) and overlays the
 * clickable Dar es Salaam beacon in plain DOM — the scene reports the marker's
 * projected screen position each frame, so the button stays real HTML (crisp
 * text, keyboard focus, Tailwind styling) instead of a texture.
 */
export default function Globe({ onReady, onEnter, view = 'day' }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<EarthGlobeHandle | null>(null);
  // Kept in refs so the scene never has to be torn down when a callback changes.
  const onReadyRef = useRef(onReady);
  const onEnterRef = useRef(onEnter);
  onReadyRef.current = onReady;
  onEnterRef.current = onEnter;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;

    createEarthGlobe(host, {
      view,
      onReady: () => onReadyRef.current?.(),
      onBeacon: ({ x, y, visible }) => {
        const el = beaconRef.current;
        if (!el) return;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.style.opacity = visible ? '1' : '0';
        el.style.pointerEvents = visible ? 'auto' : 'none';
      },
    }).then((handle) => {
      if (cancelled) {
        handle.dispose();
        return;
      }
      handleRef.current = handle;
    });

    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // The scene is created once; `view` changes are pushed through `setView`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handleRef.current?.setView(view);
  }, [view]);

  return (
    <div ref={hostRef} className="relative h-full w-full">
      {onEnter && (
        <div
          ref={beaconRef}
          className="pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-300 will-change-transform"
        >
          <button
            onClick={onEnter}
            onMouseEnter={() => sfx.hover()}
            className="group relative flex -translate-x-1/2 -translate-y-full flex-col items-center pb-2"
            aria-label="Enter the Awadhi Zone"
          >
            <span className="pointer-events-none absolute bottom-1 h-10 w-10 animate-pulseRing rounded-full border border-tz-yellow/70" />
            <span
              className="pointer-events-none absolute bottom-1 h-10 w-10 animate-pulseRing rounded-full border border-glow/60"
              style={{ animationDelay: '0.6s' }}
            />
            <div className="mb-1 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-tz-yellow backdrop-blur transition group-hover:scale-105">
              Dar es Salaam · 🇹🇿
            </div>
            <div className="animate-bouncey drop-shadow-[0_0_12px_rgba(252,209,22,0.9)]">
              <MapPin size={30} className="fill-tz-yellow text-black" strokeWidth={1.5} />
            </div>
            <div className="mt-1 whitespace-nowrap rounded-full bg-glow/15 px-2 py-0.5 text-[9px] font-medium text-glow opacity-0 transition group-hover:opacity-100">
              Tap to enter ↵
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
