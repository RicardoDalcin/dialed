import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { tones } from '../tokens';
import { decorative } from './decorative';
import { useTone } from './Surface';

export type TopFadeProps = {
  /** The top safe-area inset. The fade is solid over it, so the status bar always reads. */
  inset: number;
};

/** How far below the safe area the fade runs. */
const FADE = 28;

/**
 * Keeps scrolling content from running into the status bar: the surface's own
 * color, solid over the safe area, easing to clear over 28pt below it. Place it
 * last inside a screen's `Surface`, after the scroll view. It ignores touches.
 */
export function TopFade({ inset }: TopFadeProps) {
  const bg = tones[useTone()].bg;
  const id = `topfade${useId().replace(/[^\w-]/g, '')}`;
  const height = inset + FADE;
  const solid = inset / height;
  // Eased stops below the safe area, so the fade has no visible band where it ends.
  const stops: [number, number][] = [
    [0, 1],
    [solid, 1],
    [solid + (1 - solid) * 0.3, 0.75],
    [solid + (1 - solid) * 0.6, 0.35],
    [solid + (1 - solid) * 0.85, 0.08],
    [1, 0],
  ];

  return (
    <View {...decorative} style={{ position: 'absolute', top: 0, left: 0, right: 0, height, pointerEvents: 'none' }}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {stops.map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={bg} stopOpacity={opacity} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
