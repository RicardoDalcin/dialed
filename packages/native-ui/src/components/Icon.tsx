import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { methodIcons, uiIcons, type IconName, type IconShape } from '../icons/paths';
import { decorative } from './decorative';
import { useToneColors } from './Surface';

export type IconProps = {
  name: IconName;
  /** Rendered size in pt. 24 is the grid; stay on 20, 24 or 28. */
  size?: number;
  /** Defaults to the text color of the nearest `Surface`. */
  color?: string;
};

/** Decorative: hidden from screen readers. The control around it carries the label. */
export function Icon({ name, size = 24, color }: IconProps) {
  const tone = useToneColors();
  const stroke = color ?? tone.text;
  const isMethod = name in methodIcons;
  const shapes: readonly IconShape[] = isMethod
    ? methodIcons[name as keyof typeof methodIcons]
    : uiIcons[name as keyof typeof uiIcons];

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={isMethod ? 1.8 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
      {...decorative}>
      {shapes.map((s, i) =>
        'd' in s ? (
          <Path key={i} d={s.d} fill={s.fill ? stroke : 'none'} />
        ) : 'circle' in s ? (
          <Circle key={i} cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} />
        ) : (
          <Rect key={i} x={s.rect[0]} y={s.rect[1]} width={s.rect[2]} height={s.rect[3]} rx={s.rect[4]} />
        ),
      )}
    </Svg>
  );
}
