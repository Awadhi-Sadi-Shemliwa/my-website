import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemeSetting } from '../../lib/theme';
import { sfx } from '../../lib/sound';

const NEXT: Record<ThemeSetting, ThemeSetting> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

const LABEL: Record<ThemeSetting, string> = {
  system: 'Theme: follow system',
  light: 'Theme: light',
  dark: 'Theme: dark',
};

/**
 * Cycles system → light → dark → system. `system` is the default, so a first-time
 * visitor simply gets whatever their browser/OS already prefers.
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { setting, setSetting } = useTheme();
  const Icon = setting === 'system' ? Monitor : setting === 'light' ? Sun : Moon;

  return (
    <button
      onClick={() => {
        sfx.click();
        setSetting(NEXT[setting]);
      }}
      onMouseEnter={() => sfx.hover()}
      aria-label={LABEL[setting]}
      title={LABEL[setting]}
      className={`btn-fx neu-sm flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 ${className}`}
    >
      <Icon size={16} />
    </button>
  );
}
