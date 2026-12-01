import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { fieldStills } from '../textures/field-stills';
import type { FieldId } from '../textures/fields';
import { decorative } from './decorative';

export type CheckerFieldProps = { id: FieldId; running?: boolean };

/** Web has no Skia shader here, so the field is one still frame of the same spec. */
export function CheckerField({ id }: CheckerFieldProps) {
  const t = fieldStills[id];
  return (
    <View {...decorative} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${t.width} ${t.height}`} preserveAspectRatio="xMidYMid slice">
        <Rect x={0} y={0} width={t.width} height={t.height} fill={t.background} />
        <Path d={t.d} fill={t.foreground} />
      </Svg>
    </View>
  );
}
