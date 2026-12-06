// PROTO:recipe — editing one named recipe of a brewer, three ways. `?recipe=` picks it; without one it's a new
// recipe starting from the standard. Saving updates the brewer page, and the timer when it's the standard. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Button, Chip, EdgeFade, SheetHeader, Surface, Text, TextField, layout, space, useSheetHeader } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { kit } from '@/data/gear';
import { blankRecipe, isStandard, makeStandard, recipeById, removeRecipe, type NamedRecipe } from '@/data/recipes';
import { methodById, type Method } from '@/data/sample';

import { Picker, useVariant } from '../picker';
import { Record } from './record';
import { draftOf, save, type Draft } from './shared';
import { StepList } from './step-list';
import { Steppers } from './steppers';

const names = ['Steppers', 'Step list', 'Record'] as const;

export type VersionProps = { m: Method; d: Draft; setD: Dispatch<SetStateAction<Draft>> };

export default function RecipeProto() {
  const { method, recipe } = useLocalSearchParams<{ method: string; recipe?: string }>();
  const m = methodById(method ?? '');
  const router = useRouter();
  const [fresh] = useState(() => (m ? blankRecipe(m) : undefined));
  const existing = recipe ? recipeById(recipe) : undefined;
  if (!m || !fresh) {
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
  const r = existing && existing.methodId === m.id ? existing : fresh;
  return <Editor key={r.id} m={m} r={r} isNew={r === fresh} />;
}

function Editor({ m, r, isNew }: { m: Method; r: NamedRecipe; isNew: boolean }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const v = useVariant('recipe');
  const [d, setD] = useState(() => draftOf(m, r));
  const [standard, setStandard] = useState(() => !isNew && isStandard(r));
  const [tried, setTried] = useState(false);
  const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
  const [footerH, setFooterH] = useState(60 + space[2] + Math.max(insets.bottom, space[3]));
  // The picker sits just above the Save button.
  const pickerBottom = footerH + space[1];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/gear'));
  const wasStandard = !isNew && isStandard(r);

  const submit = () => {
    if (!d.name.trim()) return setTried(true);
    save(m, r, d);
    if (standard && !wasStandard) makeStandard(recipeById(r.id)!);
    close();
  };

  const props = { m, d, setD };
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: contentTop + space[2],
          paddingHorizontal: layout.gutter,
          paddingBottom: footerH + 28 + space[2] + layout.section,
          gap: layout.section,
        }}>
        <View style={{ gap: space[3] }}>
          <Text variant="meta">
            {kit[m.id]?.brewer ?? m.name}
            {r.credit ? ` · ${r.credit}` : ''}
          </Text>
          <TextField
            label="Recipe name"
            value={d.name}
            onChangeText={(name) => setD((x) => ({ ...x, name }))}
            placeholder="e.g. 4:6 method, Light roast"
            autoCapitalize="sentences"
            returnKeyType="done"
            error={tried && !d.name.trim() ? 'Give it a name, so you can tell your recipes apart.' : undefined}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2], alignItems: 'center' }}>
            <Chip selected={standard} onPress={() => !wasStandard && setStandard(!standard)}>
              {standard ? `${m.name}’s standard` : `Make it ${m.name}’s standard`}
            </Chip>
            {wasStandard ? <Text variant="meta">One tap on {m.name} starts it.</Text> : null}
          </View>
        </View>
        {v === 0 ? <Steppers {...props} /> : v === 1 ? <StepList {...props} /> : <Record {...props} />}
        {!isNew && !wasStandard ? (
          <Button
            variant="plain"
            onPress={() => {
              removeRecipe(r);
              close();
            }}
            style={{ alignSelf: 'flex-start' }}>
            Remove this recipe
          </Button>
        ) : null}
      </Animated.ScrollView>

      <SheetHeader title={isNew ? 'New recipe' : 'Edit recipe'} scrollY={scrollY} top={top} close={{ label: 'Close without saving', onPress: close }} />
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
        <Button variant="primary" size="lg" icon="check" onPress={submit} style={{ alignSelf: 'stretch' }}>
          {isNew ? 'Add recipe' : 'Save recipe'}
        </Button>
      </View>
      <Picker id="recipe" names={names} bottom={pickerBottom} />
    </Surface>
  );
}
