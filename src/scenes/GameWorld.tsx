import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGame, type ZoneId } from '../store/useGame';
import { useForceTheme } from '../lib/theme';
import {
  zones,
  WORLD_WIDTH,
  PLAYER_START,
  ZONE_TRIGGER_RADIUS,
  EXIT_X,
  EXIT_TRIGGER_RADIUS,
} from '../data/zones';
import PlayerCar from '../components/game/PlayerCar';
import Building from '../components/game/Building';
import ExitPortal from '../components/game/ExitPortal';
import Skyline from '../components/game/Skyline';
import Minimap from '../components/game/Minimap';
import TouchControls from '../components/game/TouchControls';
import ZonePanel from '../components/overlays/ZonePanel';
import BrandBackdrop from '../components/brand/BrandBackdrop';
import { sfx } from '../lib/sound';

const GROUND = 150;
const ACCEL = 0.9;
const FRICTION = 0.86;
const MAX_SPEED = 9;
const MAX_X = WORLD_WIDTH - 120;

type AutoTarget = ZoneId | 'exit' | null;

export default function GameWorld() {
  const openZone = useGame((s) => s.openZone);
  const activeZone = useGame((s) => s.activeZone);
  const markVisited = useGame((s) => s.markVisited);
  const visited = useGame((s) => s.visited);
  const navigate = useNavigate();

  // A night street scene — pinned to the dark palette regardless of the
  // visitor's theme, restored when they leave.
  useForceTheme('dark');

  const allVisited = zones.every((z) => visited[z.id]);
  const allRef = useRef(allVisited);
  allRef.current = allVisited;
  const visitedCount = Object.values(visited).filter(Boolean).length;

  // ----- refs driven by rAF -----
  const worldRef = useRef<HTMLDivElement>(null);
  const skylineRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(PLAYER_START);
  const velRef = useRef(0);
  const cameraRef = useRef(0);
  const heldRef = useRef<'left' | 'right' | null>(null);
  const keys = useRef<Set<string>>(new Set());
  const nearRef = useRef<ZoneId | null>(null);
  const nearExitRef = useRef(false);
  const targetRef = useRef<number | null>(null);
  const autoRef = useRef<AutoTarget>(null);
  const facingRef = useRef<'left' | 'right'>('right');
  const movingRef = useRef(false);

  // ----- render state -----
  const [nearZone, setNearZone] = useState<ZoneId | null>(null);
  const [nearExit, setNearExit] = useState(false);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [moving, setMoving] = useState(false);
  const [mapX, setMapX] = useState(PLAYER_START);
  const [marker, setMarker] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(true);

  const activeRef = useRef(activeZone);
  activeRef.current = activeZone;

  // static decor (computed once)
  const stars = useMemo(
    () =>
      Array.from({ length: 50 }).map(() => ({
        top: `${Math.random() * 45}%`,
        left: `${Math.random() * 100}%`,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.6 + 0.2,
      })),
    []
  );
  const midBuildings = useMemo(
    () =>
      Array.from({ length: 26 }).map((_, i) => ({
        left: i * 360 + 120,
        w: 70 + ((i * 53) % 60),
        h: 90 + ((i * 71) % 150),
      })),
    []
  );

  const interact = useMemo(
    () => () => {
      const id = nearRef.current;
      if (id && !activeRef.current) {
        sfx.open();
        openZone(id);
        markVisited(id);
      }
    },
    [openZone, markVisited]
  );

  const doExit = useMemo(
    () => () => {
      if (!activeRef.current) {
        sfx.takeoff();
        navigate('/'); // car exits the gate → back to the portfolio
      }
    },
    [navigate]
  );

  const driveTo = (x: number, auto: AutoTarget) => {
    targetRef.current = Math.max(80, Math.min(MAX_X, x));
    autoRef.current = auto;
    setMarker(targetRef.current);
    setShowHint(false);
  };

  // keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'a', 'arrowright', 'd'].includes(k)) {
        keys.current.add(k);
        targetRef.current = null;
        autoRef.current = null;
        setMarker(null);
        setShowHint(false);
      }
      if ((k === 'enter' || k === 'e' || k === ' ') && !activeRef.current) {
        e.preventDefault();
        if (nearExitRef.current && allRef.current) doExit();
        else interact();
      }
      if (k === 'escape' && activeRef.current) useGame.getState().closeZone();
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [interact, doExit]);

  // main loop
  useEffect(() => {
    let raf = 0;
    let lastMapUpdate = 0;
    const vw = () => window.innerWidth;

    const loop = (t: number) => {
      const paused = !!activeRef.current;

      let dir = heldRef.current;
      if (keys.current.has('arrowleft') || keys.current.has('a')) dir = 'left';
      else if (keys.current.has('arrowright') || keys.current.has('d')) dir = 'right';
      const manual = !!dir;

      velRef.current *= FRICTION;
      if (!paused && manual) {
        targetRef.current = null;
        autoRef.current = null;
        velRef.current += dir === 'left' ? -ACCEL : ACCEL;
      } else if (!paused && targetRef.current !== null) {
        const dx = targetRef.current - posRef.current;
        if (Math.abs(dx) < 6) {
          targetRef.current = null;
          setMarker(null);
        } else {
          const desired = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, dx * 0.07));
          velRef.current += (desired - velRef.current) * 0.2;
        }
      }
      velRef.current = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, velRef.current));
      posRef.current += velRef.current;
      posRef.current = Math.max(80, Math.min(MAX_X, posRef.current));

      const speed = Math.abs(velRef.current);
      const isMoving = speed > 0.4;
      if (isMoving !== movingRef.current) {
        movingRef.current = isMoving;
        setMoving(isMoving);
      }
      if (velRef.current > 0.4 && facingRef.current !== 'right') {
        facingRef.current = 'right';
        setFacing('right');
      } else if (velRef.current < -0.4 && facingRef.current !== 'left') {
        facingRef.current = 'left';
        setFacing('left');
      }

      const camera = Math.max(0, Math.min(WORLD_WIDTH - vw(), posRef.current - vw() * 0.42));
      cameraRef.current = camera;
      if (worldRef.current) worldRef.current.style.transform = `translate3d(${-camera}px,0,0)`;
      if (skylineRef.current) skylineRef.current.style.transform = `translate3d(${-camera * 0.3}px,0,0)`;
      if (midRef.current) midRef.current.style.transform = `translate3d(${-camera * 0.6}px,0,0)`;
      if (fgRef.current) fgRef.current.style.transform = `translate3d(${-camera * 1.18}px,0,0)`;
      if (carRef.current) carRef.current.style.transform = `translate3d(${posRef.current - camera}px,0,0)`;

      // nearest zone
      let near: ZoneId | null = null;
      let best = ZONE_TRIGGER_RADIUS;
      for (const z of zones) {
        const d = Math.abs(z.x - posRef.current);
        if (d < best) {
          best = d;
          near = z.id;
        }
      }
      if (near !== nearRef.current) {
        if (near) sfx.coin();
        nearRef.current = near;
        setNearZone(near);
      }

      const nExit = Math.abs(EXIT_X - posRef.current) < EXIT_TRIGGER_RADIUS;
      if (nExit !== nearExitRef.current) {
        nearExitRef.current = nExit;
        setNearExit(nExit);
      }

      // auto-enter after a mouse drive-to
      const ae = autoRef.current;
      if (!paused && ae) {
        if (ae === 'exit') {
          if (nExit && allRef.current) {
            doExit();
            autoRef.current = null;
          }
        } else if (near === ae) {
          autoRef.current = null;
          targetRef.current = null;
          setMarker(null);
          interact();
        }
      }

      if (t - lastMapUpdate > 90) {
        lastMapUpdate = t;
        setMapX(Math.round(posRef.current));
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [interact, doExit]);

  const jumpTo = (id: ZoneId) => {
    const z = zones.find((x) => x.id === id);
    if (z) driveTo(z.x, id);
  };

  // click empty road → drive there
  const onStageDown = (e: React.PointerEvent) => {
    if (activeRef.current) return;
    const worldX = e.clientX + cameraRef.current;
    driveTo(worldX, null);
  };

  return (
    <motion.div
      className="vignette absolute inset-0 overflow-hidden bg-ink"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* ===== SKY ===== */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#070d24] via-[#102243] to-[#27496e]" />
      {/* branded logo + name watermark */}
      <BrandBackdrop variant="ambient" />
      {/* stars */}
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{ top: s.top, left: s.left, width: s.size, height: s.size, opacity: s.opacity }}
        />
      ))}
      {/* moon */}
      <div className="absolute right-[12%] top-[9%] h-28 w-28 rounded-full bg-gradient-to-b from-amber-100 to-orange-300 blur-[1px] shadow-[0_0_140px_50px_rgba(255,190,110,0.4)]" />
      {/* city haze on the horizon */}
      <div className="absolute inset-x-0 bottom-[150px] h-40 bg-[radial-gradient(80%_100%_at_50%_100%,rgba(120,170,255,0.18),transparent_70%)]" />
      {/* clouds */}
      {[
        { top: '14%', dur: 70, scale: 1 },
        { top: '22%', dur: 95, scale: 0.7 },
        { top: '8%', dur: 120, scale: 1.3 },
      ].map((c, i) => (
        <motion.div
          key={i}
          className="absolute h-10 w-40 rounded-full bg-white/10 blur-xl"
          style={{ top: c.top, scale: c.scale }}
          initial={{ x: '-20vw' }}
          animate={{ x: '120vw' }}
          transition={{ duration: c.dur, repeat: Infinity, ease: 'linear', delay: i * 8 }}
        />
      ))}

      {/* ===== FAR SKYLINE ===== */}
      <div ref={skylineRef} className="pointer-events-none absolute inset-0 will-change-transform">
        <Skyline />
      </div>

      {/* ===== MID-GROUND building band (depth) ===== */}
      <div ref={midRef} className="pointer-events-none absolute inset-0 will-change-transform">
        {midBuildings.map((b, i) => (
          <div
            key={i}
            className="absolute bottom-[150px] rounded-t"
            style={{
              left: b.left,
              width: b.w,
              height: b.h,
              background: 'linear-gradient(180deg,#0e1a30,#0a1322)',
              boxShadow: 'inset 0 0 18px rgba(0,0,0,0.5)',
            }}
          />
        ))}
      </div>

      {/* ===== ROAD (under the world so reflections paint on top) ===== */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: GROUND }}>
        <div className="h-full w-full bg-gradient-to-b from-[#1c1f26] via-[#15171c] to-[#0c0e12]" />
        {/* wet asphalt sheen */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgba(120,170,255,0.10),transparent_60%)]" />
        {/* sidewalk curb */}
        <div className="absolute inset-x-0 top-0 h-3 bg-[#2d3138]" />
        <div className="absolute inset-x-0 top-3 h-px bg-white/10" />
        {/* centre lane dashes */}
        <div className="road-dashes absolute inset-x-0 top-[52%] h-1.5 opacity-80" />
      </div>

      {/* click-to-drive catcher (sits above road, below buildings via pointer-events) */}
      <div
        onPointerDown={onStageDown}
        className="absolute inset-0 z-[6] cursor-pointer"
        aria-hidden
      />

      {/* ===== WORLD (buildings + portal + reflections) ===== */}
      <div ref={worldRef} className="pointer-events-none absolute inset-0 z-[10] will-change-transform">
        {zones.map((z) => (
          <Building
            key={z.id}
            zone={z}
            near={nearZone === z.id}
            visited={!!visited[z.id]}
            onEnter={interact}
            onSelect={() => driveTo(z.x, z.id)}
          />
        ))}

        <ExitPortal
          near={nearExit}
          unlocked={allVisited}
          visitedCount={visitedCount}
          total={zones.length}
          onExit={doExit}
          onSelect={() => driveTo(EXIT_X, allVisited ? 'exit' : null)}
        />

        {/* click target marker on the road */}
        {marker !== null && (
          <motion.div
            className="absolute z-[11]"
            style={{ left: marker, bottom: GROUND - 40, transform: 'translateX(-50%)' }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <span className="block h-3 w-3 rounded-full bg-glow shadow-glow" />
            <span className="absolute -inset-2 rounded-full border border-glow/60 animate-pulseRing" />
          </motion.div>
        )}
      </div>

      {/* ===== FOREGROUND (lamps with volumetric light) ===== */}
      <div ref={fgRef} className="pointer-events-none absolute inset-0 z-[20] will-change-transform">
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 360 + i * 600;
          const palm = i % 2 === 0;
          return palm ? (
            <div key={i} className="absolute bottom-[150px] text-5xl drop-shadow-[0_6px_8px_rgba(0,0,0,0.5)]" style={{ left: x }}>
              🌴
            </div>
          ) : (
            <div key={i} className="absolute bottom-[150px] flex flex-col items-center" style={{ left: x }}>
              {/* volumetric cone */}
              <div
                className="absolute bottom-0 h-32 w-24"
                style={{
                  background: 'radial-gradient(50% 80% at 50% 0%, rgba(255,220,140,0.22), transparent 70%)',
                  clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0% 100%)',
                }}
              />
              <div className="h-3 w-3 rounded-full bg-amber-200 shadow-[0_0_20px_9px_rgba(255,220,140,0.55)]" />
              <div className="h-28 w-1 bg-[#2a3138]" />
            </div>
          );
        })}
      </div>

      {/* ===== PLAYER CAR (+ headlight glow on road) ===== */}
      <div ref={carRef} className="absolute z-30 will-change-transform" style={{ bottom: GROUND - 18, left: -75 }}>
        <div
          className="pointer-events-none absolute -z-10"
          style={{
            bottom: -6,
            left: facing === 'right' ? 60 : -120,
            width: 180,
            height: 40,
            background: 'radial-gradient(60% 100% at 50% 50%, rgba(255,245,200,0.35), transparent 70%)',
            transform: 'scaleY(0.4)',
          }}
        />
        <PlayerCar facing={facing} moving={moving} />
        {/* car reflection */}
        <div className="absolute left-0 top-full opacity-25" style={{ transform: 'scaleY(-1)', filter: 'blur(2px)' }}>
          <PlayerCar facing={facing} moving={moving} />
        </div>
      </div>

      {/* ===== HUD ===== */}
      <button
        onClick={() => {
          sfx.click();
          navigate('/');
        }}
        onMouseEnter={() => sfx.hover()}
        className="glass absolute left-3 top-3 z-[60] flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:text-white hover:shadow-glow sm:left-4 sm:top-4 sm:px-4 sm:text-sm"
      >
        <ArrowLeft size={16} /> Portfolio
      </button>

      <Minimap playerX={mapX} visited={visited} onJump={jumpTo} />

      {allVisited && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass absolute left-1/2 top-[88px] z-[55] -translate-x-1/2 rounded-full px-4 py-1.5 text-[11px] font-medium text-tz-green"
        >
          ✓ All stops explored — the Gate at the end is open →
        </motion.div>
      )}

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="glass absolute bottom-6 left-1/2 z-[55] hidden -translate-x-1/2 rounded-full px-5 py-2.5 text-sm text-white/80 sm:block"
          >
            <span className="text-glow">Click the road</span> to drive · or use{' '}
            <kbd className="chip mx-1">←</kbd>
            <kbd className="chip mx-1">→</kbd> · <kbd className="chip mx-1">Enter</kbd> at a building
          </motion.div>
        )}
      </AnimatePresence>

      <TouchControls
        onHold={(d) => {
          heldRef.current = d;
          if (d) {
            targetRef.current = null;
            autoRef.current = null;
          }
        }}
        onAction={() => (nearExit && allVisited ? doExit() : interact())}
        canAction={!!nearZone || (nearExit && allVisited)}
      />

      <AnimatePresence>{activeZone && <ZonePanel zone={activeZone} />}</AnimatePresence>
    </motion.div>
  );
}
