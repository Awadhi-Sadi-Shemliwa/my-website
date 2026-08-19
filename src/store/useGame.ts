import { create } from 'zustand';

/** The simulator route's internal cinematic. The showcase (`/`) and the game
    (`/game`) are their own routes now, not phases. */
export type Phase =
  | 'boot' // loading
  | 'globe' // dark earth + dashboard
  | 'flight' // airplane landing transition
  | 'splash'; // "Now you are entering Awadhi Zone" → into the game

export type ZoneId =
  | 'projects'
  | 'achievements'
  | 'social'
  | 'football'
  | 'gaming'
  | 'design'
  | 'certs'
  | 'pricing'
  | 'contact';

type GameState = {
  phase: Phase;
  setPhase: (p: Phase) => void;

  activeZone: ZoneId | null;
  openZone: (z: ZoneId) => void;
  closeZone: () => void;

  visited: Record<string, boolean>;
  markVisited: (z: ZoneId) => void;

  muted: boolean;
  toggleMute: () => void;

  hasInteracted: boolean;
  setInteracted: () => void;
};

function initialPhase(): Phase {
  if (typeof window !== 'undefined') {
    const s = new URLSearchParams(window.location.search).get('scene');
    if (s && ['globe', 'flight', 'splash'].includes(s)) return s as Phase;
  }
  return 'boot';
}

const ZONE_IDS: ZoneId[] = [
  'projects',
  'achievements',
  'social',
  'football',
  'gaming',
  'design',
  'certs',
  'pricing',
  'contact',
];

function initialZone(): ZoneId | null {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/game')) {
    const z = new URLSearchParams(window.location.search).get('zone') as ZoneId | null;
    if (z && ZONE_IDS.includes(z)) return z;
  }
  return null;
}

export const useGame = create<GameState>((set) => ({
  phase: initialPhase(),
  setPhase: (p) => set({ phase: p }),

  activeZone: initialZone(),
  openZone: (z) => set({ activeZone: z }),
  closeZone: () => set({ activeZone: null }),

  visited: {},
  markVisited: (z) => set((s) => ({ visited: { ...s.visited, [z]: true } })),

  muted: true,
  toggleMute: () => set((s) => ({ muted: !s.muted })),

  hasInteracted: false,
  setInteracted: () => set({ hasInteracted: true }),
}));
