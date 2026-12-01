import { Easing } from 'react-native';

import { alpha, palette as p } from './palette';

/** Spacing scale in pt. Keys are multiples of 4; 0.5/1.5/2.5 fill the small gaps. */
export const space = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export type Space = keyof typeof space;

/** Named layout values. Use these before reaching for `space`. */
export const layout = {
  /** Left/right padding of every screen. */
  gutter: 20,
  /** Between sibling tiles and cards in a grid or row. */
  gap: 10,
  /** Between sections of a screen. */
  section: 24,
  /** Inside a card. */
  cardPadding: 18,
  /** Minimum touch target. */
  hit: 44,
} as const;

/** Corner radii. Nested corners are derived: inner = outer − padding. */
export const radii = {
  sm: 12,
  md: 16,
  /** Tiles, bag cards. */
  lg: 24,
  /** Soft cards. */
  xl: 28,
  /** Sheets and heroes. */
  sheet: 32,
  /** Buttons, chips, tags, pills. */
  full: 999,
} as const;

export type Radius = keyof typeof radii;

/** Shadows as CSS strings (React Native's `boxShadow`). */
export const elevation = {
  /** A 1px ring instead of a border, for chips on a `surface`. */
  ring: `0 0 0 1px ${alpha(p.green, 0.12)}`,
  /** Floating chrome: the tab dock, the Brew button, the composer. */
  floating: [
    `0 0 0 1px ${alpha(p.green, 0.08)}`,
    `0 2px 6px ${alpha('#3b2a17', 0.08)}`,
    `0 14px 30px -10px ${alpha('#3b2a17', 0.3)}`,
  ].join(', '),
} as const;

export type Elevation = keyof typeof elevation;

/** Motion. Everything interactive uses `fast`; nothing in the app runs longer than `slow`. */
export const motion = {
  duration: { fast: 150, base: 250, slow: 400 },
  /** Strong ease-out: quick start, soft landing. */
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  /** Pressed scale for anything tappable. Never below 0.95. */
  pressScale: 0.97,
} as const;
