// Placeholder tokens — the real palette/type scale gets designed later.
export const colors = {
  light: {
    background: '#ffffff',
    surface: '#F0F0F3',
    text: '#000000',
    textMuted: '#60646C',
  },
  dark: {
    background: '#000000',
    surface: '#212225',
    text: '#ffffff',
    textMuted: '#B0B4BA',
  },
} as const;

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
} as const;

export const radii = {
  sm: 6,
  md: 12,
  lg: 20,
  full: 9999,
} as const;

export type ColorScheme = keyof typeof colors;
export type ColorToken = keyof (typeof colors)['light'];
