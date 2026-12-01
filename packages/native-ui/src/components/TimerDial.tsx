import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { alpha, color, palette as p, radii, tones } from '../tokens';
import { decorative } from './decorative';
import { useTone } from './Surface';
import { Text } from './Text';

/** `m:ss`. Elapsed time never shows hours: no brew runs that long. */
export const formatClock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export type TimerDialProps = {
  /** Seconds since the brew started. */
  elapsed: number;
  /** Planned length of the brew in seconds. The ring is full at this point. */
  total: number;
  /** Diameter in pt. 280 is the design size; smaller phones pass less, never more. */
  size?: number;
};

const DESIGN = 280;
const STROKE = 5;

/**
 * The timer's ring and clock. Sits on the timer field (a bold tone): the ring
 * fills in orange as the brew runs, and the face holds the clock and the
 * planned time. Only on the timer screen.
 */
export function TimerDial({ elapsed, total, size = DESIGN }: TimerDialProps) {
  const tone = useTone();
  const r = DESIGN / 2 - STROKE - 1;
  const circumference = 2 * Math.PI * r;
  const progress = Math.min(1, Math.max(0, elapsed / total));
  const face = DESIGN - 32;

  return (
    <View
      role="timer"
      aria-label={`${formatClock(elapsed)} of ${formatClock(total)}`}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Everything is drawn at the design size and scaled, so the clock keeps its type style. */}
      <View
        style={{
          width: DESIGN,
          height: DESIGN,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: size / DESIGN }],
        }}>
        <Svg {...decorative} width={DESIGN} height={DESIGN} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={DESIGN / 2} cy={DESIGN / 2} r={r} stroke={tones[tone].overlay} strokeWidth={STROKE} fill="none" />
          <Circle
            cx={DESIGN / 2}
            cy={DESIGN / 2}
            r={r}
            stroke={color.accent}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - progress)}
            opacity={progress > 0 ? 1 : 0}
          />
        </Svg>
        <View
          style={{
            width: face,
            height: face,
            borderRadius: radii.full,
            alignItems: 'center',
            justifyContent: 'center',
            // A darker, translucent disc so the clock reads over the moving field.
            backgroundColor: alpha(p.greenDeep, 0.6),
          }}>
          <Text variant="clock" aria-hidden>
            {formatClock(elapsed)}
          </Text>
          <Text variant="meta" tabular style={{ marginTop: 6 }} aria-hidden>
            of {formatClock(total)}
          </Text>
        </View>
      </View>
    </View>
  );
}
