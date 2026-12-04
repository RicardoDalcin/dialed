// PROTO:finish-bag — the bag page while three ways to finish a bag are compared. Delete with src/proto.
import { Button, Surface, Text, layout, space } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBag } from '@/data/sample';
import { home } from '@/navigation';

import { Picker, useVariant } from '../picker';
import { GaugeVersion } from './gauge';
import { NudgeVersion } from './nudge';
import { WrapUpVersion } from './wrap-up';

const names = ['Wrap-up', 'Gauge', 'Nudge'] as const;

export default function FinishBagProto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const v = useVariant('finish-bag');
  const live = useBag(id ?? '');
  // The last open version of the bag, so a version can keep showing it (with Undo) once it's finished.
  const [last, setLast] = useState(live);
  if (live && live !== last) setLast(live);
  const bag = live ?? last;
  // Wrap-up's closing page has its own bottom button, so the picker steps aside.
  const [covered, setCovered] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace(home));

  if (!bag) {
    return (
      <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: space[4] }}>
        <Text variant="title" role="heading">
          That bag isn’t open any more.
        </Text>
        <Button onPress={back} style={{ alignSelf: 'flex-start' }}>
          Back to Home
        </Button>
      </Surface>
    );
  }

  const pickerBottom = Math.max(insets.bottom, 12);
  // Room under the last control so the picker never covers it.
  const bottom = pickerBottom + 28 + 8 + 24;
  return (
    <View style={{ flex: 1 }}>
      {v === 0 ? (
        <WrapUpVersion key={bag.id} bag={bag} onBack={back} bottom={bottom} onCover={setCovered} />
      ) : v === 1 ? (
        <GaugeVersion key={bag.id} bag={bag} onBack={back} bottom={bottom} />
      ) : (
        <NudgeVersion key={bag.id} bag={bag} onBack={back} bottom={bottom} />
      )}
      {v === 0 && covered ? null : <Picker id="finish-bag" names={names} bottom={pickerBottom} />}
    </View>
  );
}
