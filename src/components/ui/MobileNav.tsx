import { AnimatePresence, motion } from 'framer-motion';
import { Download, Gamepad2, Globe2, Mail, X } from 'lucide-react';
import { profile } from '../../data/profile';
import { sfx } from '../../lib/sound';
import ThemeToggle from './ThemeToggle';

type Item = { id: string; label: string };

type Props = {
  open: boolean;
  onClose: () => void;
  items: Item[];
  onNavigate: (id: string) => void;
  onSimulator: () => void;
  onGame: () => void;
};

/**
 * Full-screen section menu for phones and tablets — the desktop pill nav is
 * hidden below `lg`, so without this there'd be no way to reach a section.
 */
export default function MobileNav({
  open,
  onClose,
  items,
  onNavigate,
  onSimulator,
  onGame,
}: Props) {
  const pick = (fn: () => void) => () => {
    sfx.click();
    onClose();
    fn();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="glass-strong fixed inset-0 z-[90] flex flex-col overflow-y-auto md:hidden"
        >
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <img
                src="/logo-mark.webp"
                alt={profile.fullName}
                className="logo-mark h-9 w-auto"
              />
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="glass flex h-9 w-9 items-center justify-center rounded-full text-foreground/80"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <nav className="flex flex-1 flex-col gap-1 px-4 py-4">
            {items.map((n, i) => (
              <motion.button
                key={n.id}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.02 * i, duration: 0.18 }}
                onClick={pick(() => onNavigate(n.id))}
                className="rounded-2xl px-4 py-3.5 text-left font-display text-2xl font-semibold text-foreground/85 transition hover:bg-muted hover:text-foreground active:scale-[0.98]"
              >
                {n.label}
              </motion.button>
            ))}
          </nav>

          <div className="space-y-2.5 px-4 pb-8">
            <button
              onClick={pick(onSimulator)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-tz-blue/15 px-4 py-3 text-sm font-semibold text-tz-blue"
            >
              <Globe2 size={16} /> Simulator
            </button>
            <button
              onClick={pick(onGame)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-tz-yellow/15 px-4 py-3 text-sm font-semibold text-tz-yellow"
            >
              <Gamepad2 size={16} /> Game
            </button>
            <a
              href={`mailto:${profile.contacts.email}`}
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
            >
              <Mail size={16} /> Let's talk
            </a>
            <a
              href="/Awadhi-Shemliwa-CV.pdf"
              target="_blank"
              rel="noreferrer"
              onClick={onClose}
              className="neu-sm flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-foreground"
            >
              <Download size={16} /> Download CV
            </a>
            <p className="pt-2 text-center text-[10px] uppercase tracking-[0.25em] text-muted-foreground/70">
              an example of my ability to vibecode
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
