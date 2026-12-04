import type { TextStyle } from 'react-native';

/**
 * Font family names. Each weight is its own family on native, so weight is
 * chosen by family, never by `fontWeight`. The app loads these files with
 * `@expo-google-fonts/{literata,figtree}`; the docs site declares the same
 * names with @font-face.
 */
export const fonts = {
  serifLight: 'Literata_300Light',
  serif: 'Literata_400Regular',
  sans: 'Figtree_400Regular',
  sansSemiBold: 'Figtree_600SemiBold',
} as const;

type Variant = Required<Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'>> &
  Pick<TextStyle, 'letterSpacing' | 'fontVariant'>;

const figures: TextStyle['fontVariant'] = ['lining-nums', 'tabular-nums'];

/**
 * The type scale. A closed set: a size that isn't here is a bug.
 * Literata (serif) speaks — sentences, titles, numbers. Figtree (sans) labels — UI.
 */
export const typeScale = {
  /** Timer clock. One per screen. */
  clock: { fontFamily: fonts.serifLight, fontSize: 84, lineHeight: 96, letterSpacing: -1.5, fontVariant: figures },
  /** Big standalone numbers: days off roast, a score. */
  figure: { fontFamily: fonts.serifLight, fontSize: 60, lineHeight: 68, letterSpacing: -1, fontVariant: figures },
  /** The one sentence a screen is about: the current step, a large lead. */
  display: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 41, letterSpacing: -0.34 },
  /** Page titles and the home lead sentence. */
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 35, letterSpacing: -0.28 },
  /** Conversational text: questions, replies, card sentences, item names. */
  bodyLarge: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 27 },
  /** Hints, notes, list item names, fact values. */
  body: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 25 },
  /** Text inside buttons. */
  button: { fontFamily: fonts.sansSemiBold, fontSize: 17, lineHeight: 22 },
  /** Section headings, top-bar titles, chips, links, card kickers. */
  label: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 20 },
  /** Tags and badges. */
  labelSmall: { fontFamily: fonts.sansSemiBold, fontSize: 13, lineHeight: 16 },
  /** Sub-lines under a title, "Up next", greetings. */
  meta: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 19 },
  /** Secondary meta in dense places: tile and card footers. */
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  /** Tab labels only. The floor: nothing is smaller. */
  micro: { fontFamily: fonts.sansSemiBold, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, Variant>;

export type TextVariant = keyof typeof typeScale;
