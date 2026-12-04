// PROTO:insights — Insights while three shapes are compared. Delete with src/proto.
// Opened from the Journal header ("What you like").
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Picker, useVariant } from '../picker';
import { AskVersion } from './ask';
import { RankingsVersion } from './rankings';
import { ReportVersion } from './report';

const names = ['Report', 'Rankings', 'Ask'] as const;

export default function InsightsProto() {
  const insets = useSafeAreaInsets();
  const v = useVariant('insights');
  const pickerBottom = Math.max(insets.bottom, 12);
  const bottom = pickerBottom + 28 + 8 + 24 + 24;
  return (
    <View style={{ flex: 1 }}>
      {v === 0 ? <ReportVersion bottom={bottom} /> : v === 1 ? <RankingsVersion bottom={bottom} /> : <AskVersion bottom={bottom} />}
      <Picker id="insights" names={names} bottom={pickerBottom} />
    </View>
  );
}
