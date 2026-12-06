// PROTO:grinder — one grinder's page, three ways to read which settings worked. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Button, IconButton, Surface, Text, layout, space } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grinders, useGearVersion, type Grinder } from '@/data/gear';

import { Picker, useVariant } from '../picker';
import { ByBag } from './by-bag';
import { ByMethod } from './by-method';
import { Ruler } from './ruler';
import { brews, summarize, usesOf } from './shared';

const names = ['Ruler', 'By bag', 'By method'] as const;

export default function GrinderProto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const v = useVariant('grinder');
  useGearVersion();
  const g = grinders.find((x) => x.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/gear'));

  const pickerBottom = Math.max(insets.bottom, 12);
  // Room under the last control so the picker never covers it.
  const bottom = pickerBottom + 28 + 8 + layout.section;

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap: layout.section }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="back" label="Back" onPress={back} />
        </View>
        {g ? <Body g={g} v={v} /> : <Missing onBack={back} />}
      </ScrollView>
      <Picker id="grinder" names={names} bottom={pickerBottom} />
    </Surface>
  );
}

function Body({ g, v }: { g: Grinder; v: number }) {
  const uses = usesOf(g);
  const all = summarize(uses);
  return (
    <>
      <View style={{ gap: space[1.5] }}>
        <Text variant="meta">{g.kind}</Text>
        <Text variant="title" role="heading">
          {g.name}
        </Text>
        <Text variant="body" color="muted" tabular>
          {uses.length
            ? `${brews(uses.length)} this month, between ${all.lo} and ${all.hi} on its ${g.min}–${g.max} ${g.unit}.`
            : `Goes from ${g.min} to ${g.max} ${g.unit}. Nothing brewed with it yet.`}
        </Text>
      </View>
      {v === 0 ? <Ruler g={g} uses={uses} /> : v === 1 ? <ByBag g={g} uses={uses} /> : <ByMethod g={g} uses={uses} />}
    </>
  );
}

function Missing({ onBack }: { onBack: () => void }) {
  return (
    <View style={{ gap: space[4] }}>
      <Text variant="title" role="heading">
        That grinder isn’t in your gear any more.
      </Text>
      <Button onPress={onBack} style={{ alignSelf: 'flex-start' }}>
        Back to Gear
      </Button>
    </View>
  );
}
