import { createContext, use } from 'react';
import { Platform, View, type ViewProps } from 'react-native';

import { layout, radii, tones, type Tone, type ToneColors } from '../tokens';

const ToneContext = createContext<Tone>('cream');

/** The tone of the nearest `Surface` (cream when there is none). */
export function useTone(): Tone {
  return use(ToneContext);
}

/** Text and overlay colors for the nearest `Surface`. */
export function useToneColors(): ToneColors {
  return tones[use(ToneContext)];
}

export type SurfaceProps = ViewProps & {
  /** Which surface this is. Text, icons and controls inside pick their colors from it. */
  tone?: Tone;
};

/**
 * Paints a tone and tells everything inside which tone it sits on. Use it for
 * screens and any area with its own background; use `Card` for a padded,
 * rounded block.
 */
export function Surface({ tone = 'cream', style, ...rest }: SurfaceProps) {
  return (
    <ToneContext value={tone}>
      <View style={[{ backgroundColor: tones[tone].bg }, style]} {...rest} />
    </ToneContext>
  );
}

const continuous = Platform.OS === 'ios' ? ({ borderCurve: 'continuous' } as const) : null;

export type CardProps = SurfaceProps;

/**
 * A rounded, padded block. `soft` (the default) for content cards on a cream
 * screen; a bold tone for cards that carry a checker texture.
 */
export function Card({ tone = 'soft', style, ...rest }: CardProps) {
  return (
    <Surface
      tone={tone}
      style={[{ borderRadius: radii.xl, padding: layout.cardPadding, overflow: 'hidden' }, continuous, style]}
      {...rest}
    />
  );
}
