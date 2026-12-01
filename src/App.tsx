import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useGame } from './store/useGame';
import { setMuted } from './lib/sound';
import { useRouteSeo } from './lib/useSeo';

import BootLoader from './scenes/BootLoader';
// The landing page is in the main bundle on purpose: no lazy chunk, no loader,
// first paint is the real page. Only the heavy 3D routes are split off.
import ShowcaseSite from './scenes/ShowcaseSite';
import SoundToggle from './components/ui/SoundToggle';
import HomeButton from './components/ui/HomeButton';

// Heavy scenes are code-split so the landing page paints instantly while
// three.js / the world stream in only for the visitors who ask for them.
const SimulatorFlow = lazy(() => import('./scenes/SimulatorFlow'));
const GameWorld = lazy(() => import('./scenes/GameWorld'));

/** Older links used `?scene=…`; map them onto the real routes. */
function useLegacySceneRedirect() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (pathname !== '/') return;
    const params = new URLSearchParams(search);
    const scene = params.get('scene');
    if (!scene) return;

    if (scene === 'site') {
      params.delete('scene');
      const rest = params.toString();
      navigate(rest ? `/?${rest}` : '/', { replace: true });
      return;
    }
    if (scene === 'world') {
      params.delete('scene');
      const rest = params.toString();
      navigate(rest ? `/game?${rest}` : '/game', { replace: true });
      return;
    }
    // globe / flight / splash — /simulator reads ?scene= to pick the step
    navigate(`/simulator?${params.toString()}`, { replace: true });
  }, [pathname, search, navigate]);
}

export default function App() {
  const muted = useGame((s) => s.muted);
  const location = useLocation();
  useLegacySceneRedirect();
  useRouteSeo();

  useEffect(() => {
    setMuted(muted);
  }, [muted]);

  const cinematic = location.pathname !== '/';

  return (
    <div className="relative h-full w-full overflow-hidden bg-background">
      {/* One Suspense boundary, no AnimatePresence around it: suspending inside
          an AnimatePresence subtree strands the incoming scene at its `initial`
          opacity. Each scene fades itself in instead. */}
      <Suspense fallback={<BootLoader />}>
        <Routes location={location}>
          <Route path="/" element={<ShowcaseSite />} />
          <Route path="/simulator" element={<SimulatorFlow />} />
          <Route path="/game" element={<GameWorld />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {/* Global sound toggle — only the cinematic routes make noise */}
      {cinematic && <SoundToggle />}
      {/* One-click exit back to / from anywhere in the simulator or game */}
      {cinematic && <HomeButton />}
    </div>
  );
}
