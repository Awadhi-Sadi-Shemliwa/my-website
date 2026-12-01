import type { ZoneId } from '../store/useGame';

export type Zone = {
  id: ZoneId;
  x: number; // world x position (px) where the building sits
  label: string; // signboard label
  sub: string; // small caption
  emoji: string; // building icon
  color: string; // accent / neon color
  height: number; // building height in px
};

/** Buildings along the Dar es Salaam street, left → right. */
// Colours are restricted to the Tanzanian flag palette for consistency:
// green #1eb53a · blue #00a3dd · yellow #fcd116
export const zones: Zone[] = [
  { id: 'projects', x: 900, label: 'Project Plaza', sub: 'Live work & demos', emoji: '🏗️', color: '#00a3dd', height: 300 },
  { id: 'design', x: 1750, label: 'Design Studio', sub: 'UI / UX / motion', emoji: '🎨', color: '#fcd116', height: 250 },
  { id: 'gaming', x: 2600, label: 'Arcade', sub: 'EA FC & F1 sim racing', emoji: '🎮', color: '#1eb53a', height: 280 },
  { id: 'football', x: 3450, label: 'The Stadium', sub: 'Football / FC', emoji: '⚽', color: '#1eb53a', height: 320 },
  { id: 'social', x: 4300, label: 'The Feed', sub: 'LinkedIn, X, Instagram & GitHub', emoji: '📸', color: '#00a3dd', height: 260 },
  { id: 'achievements', x: 5150, label: 'Hall of Fame', sub: 'Achievements', emoji: '🏆', color: '#fcd116', height: 300 },
  { id: 'certs', x: 6000, label: 'The Academy', sub: 'Education & certs', emoji: '🎓', color: '#00a3dd', height: 290 },
  { id: 'pricing', x: 6850, label: 'Hire Desk', sub: 'Services & pricing', emoji: '💼', color: '#1eb53a', height: 270 },
  { id: 'contact', x: 7700, label: 'Control Tower', sub: 'Get in touch', emoji: '📡', color: '#fcd116', height: 340 },
];

export const WORLD_WIDTH = 9000;
export const PLAYER_START = 250;
export const ZONE_TRIGGER_RADIUS = 160;

/** The glowing exit gate at the end of the street → the Showcase site. */
export const EXIT_X = 8550;
export const EXIT_TRIGGER_RADIUS = 150;
