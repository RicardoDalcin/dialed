// PROTO:first-launch — first launch while three ways in are compared. Delete with src/proto.
// Reached at /welcome, or from Settings → "Show first launch again".
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Picker, useVariant } from '../picker';
import { BrewFirstVersion } from './brew-first';
import { OnePageVersion } from './one-page';
import { StepsVersion } from './steps';

const names = ['Steps', 'One page', 'Brew first'] as const;

export default function FirstLaunchProto() {
  const insets = useSafeAreaInsets();
  const v = useVariant('first-launch');
  const pickerBottom = Math.max(insets.bottom, 12);
  // Room under the last control so the picker never covers it.
  const bottom = pickerBottom + 28 + 8 + 24;
  return (
    <View style={{ flex: 1 }}>
      {/* First launch has no Back; a stray swipe shouldn't drop you on an empty Home. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      {v === 0 ? <StepsVersion bottom={bottom} /> : v === 1 ? <OnePageVersion bottom={bottom} /> : <BrewFirstVersion bottom={bottom} />}
      <Picker id="first-launch" names={names} bottom={pickerBottom} />
    </View>
  );
}
