import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGame } from '../store/useGame';
import { useForceTheme } from '../lib/theme';
import BootLoader from './BootLoader';
// Imported eagerly on purpose: SimulatorFlow is itself lazy-loaded, so these
// only download once someone opens /simulator — and once they have, they need
// all three. Suspending *inside* the AnimatePresence below would tear down its
// presence tracking mid-transition and leave the next scene stuck at opacity 0.
import GlobeScene from './GlobeScene';
import FlightScene from './FlightScene';
import SplashScene from './SplashScene';

/**
 * The vibecoded simulator: boot → 3D globe → landing at Julius Nyerere →
 * "Now entering the Awadhi Zone" → the drivable game at /game.
 */
export default function SimulatorFlow() {
  // Night scenes. They never read correctly in the light palette.
  useForceTheme('dark');

  const phase = useGame((s) => s.phase);
  const setPhase = useGame((s) => s.setPhase);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const from = params.get('scene');

  // Re-entering /simulator (browser back from the game, a nav click) restarts
  // the cinematic rather than dropping you on a stale splash screen —
  // unless ?scene= asks for a specific step (handy for dev and deep links).
  useEffect(() => {
    setPhase(
      from === 'globe' || from === 'flight' || from === 'splash' ? from : 'boot'
    );
  }, [setPhase, from]);

  return (
    <AnimatePresence mode="wait">
      {phase === 'boot' && <BootLoader key="boot" onDone={() => setPhase('globe')} />}
      {phase === 'globe' && <GlobeScene key="globe" />}
      {phase === 'flight' && <FlightScene key="flight" />}
      {phase === 'splash' && <SplashScene key="splash" onEnter={() => navigate('/game')} />}
    </AnimatePresence>
  );
}
