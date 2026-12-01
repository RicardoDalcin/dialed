import { color, elevation, isBold, palette as p, tones, type Tone } from '../tokens';

export interface ControlColors {
  bg: string;
  fg: string;
  shadow?: string;
}

/** Strong fill: the one action a screen is about, or a selected choice. */
export function strongFill(tone: Tone): ControlColors {
  // On a bold surface green would vanish, so the strong fill flips to cream.
  return isBold(tone) ? { bg: p.cream, fg: p.ink } : { bg: color.primary, fg: color.onPrimary };
}

/** Quiet fill: everything else. One step off the surface it sits on. */
export function quietFill(tone: Tone): ControlColors {
  if (isBold(tone)) return { bg: tones[tone].overlay, fg: tones[tone].text };
  if (tone === 'soft') return { bg: color.bg, fg: p.green, shadow: elevation.ring };
  return { bg: color.surface, fg: p.green };
}
