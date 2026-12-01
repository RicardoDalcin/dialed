import { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { bakedTextures } from '../textures/baked';
import { tones } from '../tokens';
import { decorative } from './decorative';
import { useTone } from './Surface';

export type TextureId = keyof typeof bakedTextures;

export type TextureProps = {
  /** A baked pattern from `textures/patterns.json`. */
  id: TextureId;
  /**
   * Fade into the surface from 40% of the height down. For tonal checkers at
   * the top of a cream screen; never on a tile or bag card.
   */
  fade?: boolean;
  /** Layout only: where the texture sits. It fills its box (cover fit) by default. */
  style?: StyleProp<ViewStyle>;
};

// Eased stops, so the fade doesn't show a band where it ends.
const fadeStops = [
  [0.4, 0],
  [0.55, 0.12],
  [0.7, 0.42],
  [0.85, 0.78],
  [1, 1],
] as const;

/**
 * A still checker, cover-fit to its box like `preserveAspectRatio="slice"`.
 * Decorative: it ignores touches and is hidden from screen readers. The path is
 * baked at build time, so drawing it costs a parse, not an engine run.
 */
export function Texture({ id, fade, style }: TextureProps) {
  const t = bakedTextures[id];
  const surface = tones[useTone()].bg;
  const gradientId = `fade${useId().replace(/[^\w-]/g, '')}`;

  return (
    <View {...decorative} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${t.width} ${t.height}`} preserveAspectRatio="xMidYMid slice">
        <Rect x={0} y={0} width={t.width} height={t.height} fill={t.background} />
        <Path d={t.d} fill={t.foreground} />
      </Svg>
      {fade ? (
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              {fadeStops.map(([offset, opacity]) => (
                <Stop key={offset} offset={offset} stopColor={surface} stopOpacity={opacity} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${gradientId})`} />
        </Svg>
      ) : null}
    </View>
  );
}
