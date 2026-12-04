// PROTO:recipe — editing a brewer's usual recipe, three ways. Saving changes the recipe on Gear and the timer. Delete with src/proto.
import { Button, EdgeFade, IconButton, Surface, Text, layout, space } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { kit, typeOf } from '@/data/gear';
import { methodById, type Method } from '@/data/sample';

import { Picker, useVariant } from '../picker';
import { Record } from './record';
import { draftOf, save, typeName, type Draft } from './shared';
import { StepList } from './step-list';
import { Steppers } from './steppers';

const names = ['Steppers', 'Step list', 'Record'] as const;

export type VersionProps = { m: Method; d: Draft; setD: Dispatch<SetStateAction<Draft>> };

export default function RecipeProto() {
  const { method } = useLocalSearchParams<{ method: string }>();
  const m = methodById(method ?? '');
  const router = useRouter();
  if (!m) {
    return (
      <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: space[4] }}>
        <Text variant="title" role="heading">
          That brewer isn’t in your gear any more.
        </Text>
        <Button onPress={() => router.back()} style={{ alignSelf: 'flex-start' }}>
          Back to Gear
        </Button>
      </Surface>
    );
  }
  return <Editor key={m.id} m={m} />;
}

function Editor({ m }: { m: Method }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const v = useVariant('recipe');
  const [d, setD] = useState(() => draftOf(m));
  const headerTop = Platform.OS === 'ios' ? space[2] : insets.top;
  const [footerH, setFooterH] = useState(60 + space[2] + Math.max(insets.bottom, space[3]));
  // The picker sits just above the Save button.
  const pickerBottom = footerH + space[1];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/gear'));

  const props = { m, d, setD };
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: headerTop,
          paddingHorizontal: layout.gutter,
          paddingBottom: footerH + 28 + space[2] + layout.section,
          gap: layout.section,
        }}>
        <View style={{ height: 56, alignItems: 'center', justifyContent: 'center', marginBottom: -layout.section }}>
          <Text variant="label" role="heading">
            Usual recipe
          </Text>
        </View>
        <View style={{ gap: space[1] }}>
          <Text variant="meta">
            {kit[m.id]?.brewer ?? m.name} · {typeName[typeOf(m)]}
          </Text>
          <Text variant="title">{m.name}</Text>
        </View>
        {v === 0 ? <Steppers {...props} /> : v === 1 ? <StepList {...props} /> : <Record {...props} />}
      </ScrollView>

      <IconButton
        icon="close"
        label="Close without saving"
        floating
        onPress={close}
        style={{ position: 'absolute', top: headerTop + 6, left: layout.gutter }}
      />
      <EdgeFade edge="bottom" solid={footerH} />
      <View
        onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: layout.gutter,
          paddingTop: space[2],
          paddingBottom: Math.max(insets.bottom, space[3]),
        }}>
        <Button
          variant="primary"
          size="lg"
          icon="check"
          onPress={() => {
            save(m, d);
            close();
          }}
          style={{ alignSelf: 'stretch' }}>
          Save recipe
        </Button>
      </View>
      <Picker id="recipe" names={names} bottom={pickerBottom} />
    </Surface>
  );
}
