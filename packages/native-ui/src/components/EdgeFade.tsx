import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { tones } from '../tokens';
import { decorative } from './decorative';
import { useTone } from './Surface';

export type EdgeFadeProps = {
  /** Which edge of the parent it sits on. */
  edge: 'top' | 'bottom';
  /** Points from that edge that stay fully opaque: the safe area and the bar's controls. */
  solid: number;
};

/** How far past `solid` the fade eases to clear. */
const FADE = 24;

/**
 * The scroll edge under a sheet's floating footer: the surface's own
 * color, solid behind the bar and easing to clear past it, so content scrolling
 * underneath dissolves instead of being cut. Place it after the scroll view and
 * before the bar. It ignores touches.
 */
export function EdgeFade({ edge, solid }: EdgeFadeProps) {
  const bg = tones[useTone()].bg;
  const id = `edgefade${useId().replace(/[^\w-]/g, '')}`;
  const height = solid + FADE;
  const s = solid / height;
  // Eased stops, so the fade has no visible band where it ends.
  const stops: [number, number][] = [
    [0, 1],
    [s, 1],
    [s + (1 - s) * 0.3, 0.75],
    [s + (1 - s) * 0.6, 0.35],
    [s + (1 - s) * 0.85, 0.08],
    [1, 0],
  ];
  const top = edge === 'top';

  return (
    <View {...decorative} style={[styles.fade, top ? { top: 0 } : { bottom: 0 }, { height }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1={top ? 0 : 1} x2="0" y2={top ? 1 : 0}>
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

// react-native-web only honours pointerEvents from a created style.
const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, pointerEvents: 'none' },
});
