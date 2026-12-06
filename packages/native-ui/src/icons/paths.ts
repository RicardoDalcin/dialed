// Icon geometry on a 24 × 24 grid. Drawn as strokes with round caps and joins.
// UI icons use a 1.6 stroke, method icons 1.8 (they're shown larger and alone).
// Source: proto/screens/shared.js.

export type IconShape =
  | { d: string; fill?: boolean }
  | { circle: [cx: number, cy: number, r: number] }
  | { rect: [x: number, y: number, w: number, h: number, rx: number] };

export const uiIcons = {
  brew: [
    { d: 'M4 9h13v3.5A6.5 6.5 0 0 1 10.5 19h0A6.5 6.5 0 0 1 4 12.5V9Z' },
    { d: 'M17 10.5h1.25a2.75 2.75 0 0 1 0 5.5H16' },
    { d: 'M8.5 3.5c0 1.4 1.4 1.6 1.4 3M12.5 3.5c0 1.4 1.4 1.6 1.4 3' },
  ],
  journal: [
    { d: 'M6 3.5h10.5A2.5 2.5 0 0 1 19 6v14.5H8.5A2.5 2.5 0 0 1 6 18V3.5Z' },
    { d: 'M6 18a2.5 2.5 0 0 1 2.5-2.5H19' },
    { d: 'M10 8h5' },
  ],
  beans: [
    { d: 'M15.8 4.6c3 2.1 3.2 7.3.4 11.5s-7.6 5.8-10.6 3.7-3.2-7.3-.4-11.5 7.6-5.8 10.6-3.7Z' },
    { d: 'M15.8 4.6c-2.6 1-3.3 4-4.1 7s-2.1 5.9-6.1 7.9' },
  ],
  gear: [{ d: 'M4 7h9M17 7h3M4 17h3M11 17h9' }, { circle: [15, 7, 2] }, { circle: [9, 17, 2] }],
  home: [{ d: 'M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19v-8.5Z' }],
  plus: [{ d: 'M12 5v14M5 12h14' }],
  minus: [{ d: 'M5 12h14' }],
  chevron: [{ d: 'm9 6 6 6-6 6' }],
  back: [{ d: 'm15 6-6 6 6 6' }],
  close: [{ d: 'M6 6l12 12M18 6 6 18' }],
  arrow: [{ d: 'M5 12h14M13 6l6 6-6 6' }],
  pause: [{ d: 'M9 5v14M15 5v14' }],
  play: [{ d: 'M8 5.5v13l10.5-6.5L8 5.5Z', fill: true }],
  scan: [
    { d: 'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2' },
    { circle: [12, 12, 3.2] },
  ],
  share: [{ d: 'M12 4v11M7.5 8.5 12 4l4.5 4.5' }, { d: 'M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5' }],
  mic: [{ rect: [9, 3.5, 6, 11, 3] }, { d: 'M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V20.5' }],
  check: [{ d: 'm5 12.5 4.5 4.5L19 7.5' }],
  person: [{ circle: [12, 8.5, 3.5] }, { d: 'M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5' }],
  /** A menu of more actions: three dots. */
  more: [{ circle: [6, 12, 0.6] }, { circle: [12, 12, 0.6] }, { circle: [18, 12, 0.6] }],
  edit: [{ d: 'M15.5 5.5 18.5 8.5M5 19l1-4L16 5a2.1 2.1 0 0 1 3 3L9 18l-4 1Z' }],
  /** Remove for good: a bin. */
  trash: [{ d: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5' }],
  /** A whole bag in the freezer: the days-off-roast clock stops. */
  frozen: [{ d: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9' }, { d: 'M9.5 4.5 12 6.5l2.5-2M9.5 19.5 12 17.5l2.5 2' }],
  /** Two bags of the same coffee, linked. */
  link: [{ d: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1' }, { d: 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' }],
  /** Filled: ratings. Draw unrated stars in `color.inactive`, rated ones in `color.accent`. */
  star: [{ d: 'M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.6l-5.1 2.8L8 13.6l-4.3-4 5.8-.7L12 3.6Z', fill: true }],
} as const satisfies Record<string, readonly IconShape[]>;

export const methodIcons = {
  pourover: [{ d: 'M4.5 5.5h15L13 19h-2L4.5 5.5Z' }, { d: 'M8.5 8.5 12 15.5l3.5-7' }],
  espresso: [
    { d: 'M3 9.5h11.5v.75A3.25 3.25 0 0 1 11.25 13.5h-5A3.25 3.25 0 0 1 3 10.25V9.5Z' },
    { d: 'M14.5 10.25h5a1.25 1.25 0 0 1 0 2.5h-5.3' },
    { d: 'M6.5 13.5v2.5M11 13.5v2.5' },
  ],
  frenchpress: [
    { rect: [5.5, 8, 10, 12, 2] },
    { d: 'M15.5 10.5h1.75a1.75 1.75 0 0 1 1.75 1.75v3.5a1.75 1.75 0 0 1-1.75 1.75H15.5' },
    { d: 'M10.5 3.5V8M8 3.5h5M5.5 12h10' },
  ],
  moka: [
    { d: 'M10.5 3.5h3' },
    { d: 'M8 6h8l-1.25 5.5h-5.5L8 6Z' },
    { d: 'M9.25 11.5 7.5 20h9l-1.75-8.5' },
    { d: 'M16 7h1.75a1 1 0 0 1 1 1v3.25L16.75 13' },
    { d: 'M8 6 6 8.5' },
  ],
  other: [{ circle: [10.5, 12, 6.5] }, { circle: [10.5, 12, 3] }, { d: 'M17 12h4' }],
} as const satisfies Record<string, readonly IconShape[]>;

export type UiIconName = keyof typeof uiIcons;
export type MethodIconName = keyof typeof methodIcons;
export type IconName = UiIconName | MethodIconName;
