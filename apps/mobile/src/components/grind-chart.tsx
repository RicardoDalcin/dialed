import { Text, color, fonts, tones, typeScale } from '@dialed/native-ui';
import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';

import type { Brew } from '@/data/sample';

const HEIGHT = 150;
const PAD = { l: 26, r: 8, t: 10, b: 24 };

/**
 * Rating against grind setting, one dot per brew, the best one larger and
 * orange. Sits on a soft card. Fewer than three brews say so instead of
 * plotting noise.
 */
export function GrindChart({ brews, best }: { brews: Brew[]; best?: Brew }) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  if (brews.length < 3) {
    return (
      <Text variant="body" color="muted">
        Brew it a few more times and a pattern will show up here.
      </Text>
    );
  }

  const grinds = brews.map((b) => b.grind);
  const lo = Math.min(...grinds) - 0.5;
  const hi = Math.max(...grinds) + 0.5;
  const x = (g: number) => PAD.l + ((g - lo) / (hi - lo)) * (width - PAD.l - PAD.r);
  const y = (r: number) => PAD.t + (1 - (r - 2) / 3) * (HEIGHT - PAD.t - PAD.b);
  const ticks = Array.from(new Set(grinds)).sort((a, b) => a - b).filter((_, i, all) => all.length <= 6 || i % 2 === 0);
  const tick = { fontFamily: fonts.sans, fontSize: typeScale.caption.fontSize, fill: tones.soft.textMuted };
  const label = best ? `Ratings by grind setting. Best rating, ${best.rating}, at grind ${best.grind}.` : 'Ratings by grind setting.';

  return (
    <View onLayout={onLayout} style={{ height: HEIGHT }} role="img" aria-label={label}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {[2, 3, 4, 5].map((r) => (
            <Line key={r} x1={PAD.l} x2={width - PAD.r} y1={y(r)} y2={y(r)} stroke={color.border} strokeWidth={1} />
          ))}
          {[2, 3, 4, 5].map((r) => (
            <SvgText key={`r${r}`} x={PAD.l - 8} y={y(r) + 4} textAnchor="end" {...tick}>
              {r}
            </SvgText>
          ))}
          {ticks.map((g) => (
            <SvgText key={`g${g}`} x={x(g)} y={HEIGHT - 6} textAnchor="middle" {...tick}>
              {g}
            </SvgText>
          ))}
          {brews.map((b) =>
            b === best ? null : (
              <Circle key={b.n} cx={x(b.grind)} cy={y(Math.max(2, b.rating))} r={4} fill={tones.soft.text} opacity={0.55} />
            ),
          )}
          {best ? <Circle cx={x(best.grind)} cy={y(best.rating)} r={6} fill={color.accent} /> : null}
        </Svg>
      ) : null}
    </View>
  );
}
