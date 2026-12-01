import { useEffect } from 'react';
import { Home } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { sfx } from '../../lib/sound';

/**
 * One-click way back to `/` from the simulator and the game, at any point —
 * no need to finish the flight or reach the gate. Esc does the same.
 */
export default function HomeButton() {
  const navigate = useNavigate();
  // The game's minimap owns the top-centre, so there the button sits top-left;
  // on the simulator the left and right are taken by the title and view toggle.
  const inGame = useLocation().pathname === '/game';
  const goHome = () => {
    sfx.click();
    navigate('/');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  return (
    <button
      onClick={goHome}
      onMouseEnter={() => sfx.hover()}
      aria-label="Back to home"
      title="Back to home (Esc)"
      className={`glass fixed top-3 z-[110] flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-white/85 transition hover:text-white hover:shadow-glow active:scale-95 sm:top-4 sm:px-4 sm:text-sm ${
        inGame ? 'left-3 sm:left-4' : 'left-1/2 -translate-x-1/2'
      }`}
    >
      <Home size={15} />
      <span>Home</span>
    </button>
  );
}
