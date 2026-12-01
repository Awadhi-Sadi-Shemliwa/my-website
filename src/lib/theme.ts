import { useCallback, useEffect, useState } from 'react';

/** What the user picked. `system` follows the browser/OS preference live. */
export type ThemeSetting = 'light' | 'dark' | 'system';
/** What actually ends up on <html>. */
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'awadhi-theme';
const THEME_COLOR: Record<Theme, string> = { dark: '#1d1a16', light: '#ece3d6' };
const NIGHT_COLOR = '#05070d';

const media = () =>
  typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)');

export function systemTheme(): Theme {
  return media()?.matches ? 'dark' : 'light';
}

export function readSetting(): ThemeSetting {
  if (typeof localStorage === 'undefined') return 'system';
  const v = localStorage.getItem(STORAGE_KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
}

export function resolve(setting: ThemeSetting): Theme {
  return setting === 'system' ? systemTheme() : setting;
}

/** Paints the theme onto <html> — the class Tailwind's `darkMode: ['class']` keys off. */
export function applyTheme(theme: Theme, night = false) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
  // `cream` is the portfolio page's warm palette; the night scenes opt out.
  root.classList.toggle('cream', !night);
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', night ? NIGHT_COLOR : THEME_COLOR[theme]);
}

/**
 * The user's theme, defaulting to whatever the browser/OS reports and following
 * it live for as long as they haven't picked an explicit side.
 */
export function useTheme() {
  const [setting, setSettingState] = useState<ThemeSetting>(readSetting);
  const [theme, setTheme] = useState<Theme>(() => resolve(readSetting()));

  // Follow the OS while the setting is `system`.
  useEffect(() => {
    if (setting !== 'system') {
      setTheme(setting);
      return;
    }
    const mq = media();
    if (!mq) return;
    const sync = () => setTheme(mq.matches ? 'dark' : 'light');
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [setting]);

  // Paint it. This hook is only mounted on the themable route, so it never
  // fights `useForceTheme` on the cinematic ones.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setSetting = useCallback((next: ThemeSetting) => {
    if (next === 'system') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
    setSettingState(next);
  }, []);

  return { setting, theme, setSetting };
}

/**
 * Pins <html> to one theme while a route is mounted, restoring the user's own
 * theme on the way out. The simulator, flight and game scenes are night scenes —
 * they only ever read correctly in the dark palette.
 */
export function useForceTheme(theme: Theme) {
  useEffect(() => {
    applyTheme(theme, true);
    return () => applyTheme(resolve(readSetting()));
  }, [theme]);
}
