import { Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../../store/useGame';
import { sfx } from '../../lib/sound';

export default function SoundToggle() {
  const muted = useGame((s) => s.muted);
  const toggle = useGame((s) => s.toggleMute);

  return (
    <button
      onClick={() => {
        toggle();
        // play a confirm tone right after unmuting
        setTimeout(() => sfx.click(), 30);
      }}
      className="glass fixed bottom-4 right-4 z-[120] flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:text-white hover:shadow-glow"
      aria-label={muted ? 'Unmute' : 'Mute'}
      title={muted ? 'Unmute sound' : 'Mute sound'}
    >
      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
    </button>
  );
}
