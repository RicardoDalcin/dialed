// PROTO:settings — Profile and settings while three layouts are compared. Delete with src/proto.
// Opened from Home's person button.
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Picker, useVariant } from '../picker';
import { ListVersion } from './list';
import { ProfileVersion } from './profile';
import { SentencesVersion } from './sentences';

const names = ['List', 'Profile', 'Sentences'] as const;

export default function SettingsProto() {
  const insets = useSafeAreaInsets();
  const v = useVariant('settings');
  const pickerBottom = Math.max(insets.bottom, 12);
  const bottom = pickerBottom + 28 + 8 + 24 + 24;
  return (
    <View style={{ flex: 1 }}>
      {v === 0 ? <ListVersion bottom={bottom} /> : v === 1 ? <ProfileVersion bottom={bottom} /> : <SentencesVersion bottom={bottom} />}
      <Picker id="settings" names={names} bottom={pickerBottom} />
    </View>
  );
}
