import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { typeScale, type TextVariant, type ToneColors } from '../tokens';
import { useToneColors } from './Surface';

export type TextColor = 'default' | 'strong' | 'muted' | 'accent';

const toneKey: Record<TextColor, keyof ToneColors> = {
  default: 'text',
  strong: 'textStrong',
  muted: 'textMuted',
  accent: 'textAccent',
};

// Labels name things, so they're strong; meta steps back, so it's muted.
const defaultColor: Record<TextVariant, TextColor> = {
  clock: 'default',
  figure: 'default',
  display: 'default',
  title: 'default',
  bodyLarge: 'default',
  body: 'default',
  button: 'default',
  label: 'strong',
  labelSmall: 'strong',
  meta: 'muted',
  caption: 'muted',
  micro: 'muted',
};

// Big type stops growing with Dynamic Type before it breaks the layout.
const maxScale: Partial<Record<TextVariant, number>> = { clock: 1.15, figure: 1.15, display: 1.3, title: 1.4 };

const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  /** Resolved against the nearest `Surface`, so it stays legible on any tone. */
  color?: TextColor;
  /** Equal-width digits, for numbers that change. `clock` and `figure` always have them. */
  tabular?: boolean;
};

export function Text({ variant = 'body', color, tabular, style, ...rest }: TextProps) {
  const tone = useToneColors();
  return (
    <RNText
      maxFontSizeMultiplier={maxScale[variant]}
      style={[typeScale[variant], { color: tone[toneKey[color ?? defaultColor[variant]]] }, tabular && tabularNums, style]}
      {...rest}
    />
  );
}
