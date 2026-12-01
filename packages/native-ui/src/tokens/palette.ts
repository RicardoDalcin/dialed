// Primitive palette. Components never import this directly: they use the
// semantic tokens in `color.ts`. The oklch source is kept beside each hex so
// the values can be re-derived (React Native has no oklch support).
export const palette = {
  cream: '#f8f2e5', // oklch(0.962 0.018 84)
  cream2: '#f1e6d5', // oklch(0.93 0.026 80)
  cream3: '#e6d7c1', // oklch(0.885 0.034 78)
  sand: '#d8c0a1', // oklch(0.82 0.05 75)
  paper: '#fdfaf3', // oklch(0.985 0.01 84)
  green: '#104832', // oklch(0.36 0.07 162)
  greenDeep: '#043422', // oklch(0.29 0.06 162)
  ink: '#0d2d21', // oklch(0.27 0.045 165)
  blue: '#173766', // oklch(0.34 0.09 258)
  blueDeep: '#0c264a', // oklch(0.27 0.075 258)
  orange: '#e46f2a', // oklch(0.67 0.165 47)
  orangeSoft: '#edc09d', // oklch(0.84 0.07 60)
  orangeInk: '#b04613', // oklch(0.53 0.15 42)
  muted: '#4f6052', // oklch(0.47 0.03 150)
} as const;

export type PaletteColor = keyof typeof palette;

/** `#rrggbb` + alpha (0–1) → `rgba()`. For translucent fills and shadows. */
export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
