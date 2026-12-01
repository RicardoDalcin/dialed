import { alpha, palette as p } from './palette';

/**
 * Semantic colors for app chrome. Light only: dark mode isn't designed yet.
 * Text colors are not here — they depend on the surface underneath, so they
 * live on each tone below and `<Text>` picks them up from the nearest surface.
 */
export const color = {
  /** Screen background. */
  bg: p.cream,
  /** Soft cards, secondary buttons, unselected choices. */
  surface: p.cream2,
  /** Selected tab, neutral tags: one step darker than `surface`. */
  surfaceStrong: p.cream3,
  /** Things that float over content: the tab dock, the composer. Pair with `elevation.floating`. */
  surfaceRaised: p.paper,
  /** Primary button fill, selected choice. */
  primary: p.green,
  onPrimary: p.cream,
  /** Brew button, timer ring, rated stars. A fill only — 2.85:1 on cream, never text. */
  accent: p.orange,
  onAccent: p.ink,
  /** Warning-ish tag fill ("running low"). */
  accentSoft: p.orangeSoft,
  /** Outline ring on chips that sit on a `surface`. */
  border: alpha(p.green, 0.12),
  /** Hairline separators. */
  divider: alpha(p.green, 0.08),
  /** Dims the screen under a menu that floats over everything (the Brew radial). Never under text. */
  scrim: alpha(p.ink, 0.5),
  /** Unselected star glyphs. Decorative only. */
  inactive: p.sand,
} as const;

export type ColorToken = keyof typeof color;

export interface ToneColors {
  bg: string;
  /** Default text: sentences, values. */
  text: string;
  /** Titles and names. */
  textStrong: string;
  /** Meta lines, hints, labels that step back. */
  textMuted: string;
  /** Kickers and links. */
  textAccent: string;
  /** Translucent fill for tags and pills that sit on this tone. */
  overlay: string;
}

const onCream = {
  text: p.green, // 9.4:1 on cream
  textStrong: p.ink, // 13.3:1
  textMuted: p.muted, // 6.0:1 on cream, 4.75:1 on cream3
  textAccent: p.orangeInk, // 5.05:1 on cream, 4.58:1 on cream2
};

const onDark = {
  text: p.cream,
  textStrong: p.cream,
  textMuted: alpha(p.cream, 0.8),
  textAccent: p.orangeSoft, // 6.3:1 on green
  overlay: alpha(p.cream, 0.16),
};

/**
 * Every surface a screen can paint. A closed set: anything else is a bug.
 * - `cream` — the screen itself.
 * - `soft` — soft tan cards on cream.
 * - `green` `blue` `orange` `ink` — bold surfaces: method tiles, bag cards,
 *   the bag hero, the timer field. Usually carry a checker.
 */
export const tones = {
  cream: { bg: p.cream, ...onCream, overlay: p.cream2 },
  soft: { bg: p.cream2, ...onCream, overlay: p.cream3 },
  green: { bg: p.green, ...onDark },
  blue: { bg: p.blue, ...onDark },
  ink: { bg: p.ink, ...onDark },
  // Ink on orange is 4.66:1, so muted text stays full ink: a translucent ink fails AA.
  orange: { bg: p.orange, text: p.ink, textStrong: p.ink, textMuted: p.ink, textAccent: p.ink, overlay: alpha(p.ink, 0.12) },
} as const satisfies Record<string, ToneColors>;

export type Tone = keyof typeof tones;
export type BoldTone = Exclude<Tone, 'cream' | 'soft'>;

export function isBold(tone: Tone): tone is BoldTone {
  return tone !== 'cream' && tone !== 'soft';
}
