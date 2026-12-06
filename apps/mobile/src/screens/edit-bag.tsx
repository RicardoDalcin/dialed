// Edit bag: New bag's form as a sheet, filled in with the bag, saying "Save changes".
// Opened by the edit button on the bag page.
import {
  BagCard,
  Button,
  Chip,
  ChoiceGroup,
  SheetHeader,
  Surface,
  Text,
  TextField,
  layout,
  space,
  useSheetHeader,
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MethodChoice, RoastedChoice, SizeChoice } from '@/components/bag-choices';
import { grams } from '@/data/format';
import { knownRoasters, shortName } from '@/data/new-bag';
import { useBag, type Bag } from '@/data/sample';
import { editMissing, editOf, saveEdit, type BagEdit } from '@/data/edit-bag';
import { useKeyboardLift } from '@/hooks/use-keyboard-lift';

export default function EditBagSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bag = useBag(id ?? '');
  const router = useRouter();
  if (!bag) {
    return (
      <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: space[4] }}>
        <Text variant="title" role="heading">
          That bag isn’t open any more.
        </Text>
        <Button onPress={() => router.back()} style={{ alignSelf: 'flex-start' }}>
          Go back
        </Button>
      </Surface>
    );
  }
  return <EditForm bag={bag} />;
}

function EditForm({ bag }: { bag: Bag }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [before] = useState(() => editOf(bag));
  const [e, setE] = useState<BagEdit>(before);
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<BagEdit>) => setE((x) => ({ ...x, ...patch }));
  const roasterRef = useRef<TextInputInstance>(null);
  const nameRef = useRef<TextInputInstance>(null);
  const originRef = useRef<TextInputInstance>(null);
  const errors = tried ? editMissing(e) : { roaster: undefined, name: undefined };
  const [roasters] = useState(knownRoasters);
  // The title and both buttons stay pinned; the form scrolls under them.
  const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
  const [keyboardRef, lift] = useKeyboardLift();
  const resting = e.roastedDaysAgo < 10;

  const submit = () => {
    const m = editMissing(e);
    if (m.roaster || m.name) {
      setTried(true);
      (m.roaster ? roasterRef : nameRef).current?.focus();
      return;
    }
    saveEdit(bag, before, e);
    router.back();
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <View ref={keyboardRef} style={{ flex: 1, paddingBottom: lift }}>
        <View style={{ flex: 1 }}>
          <Animated.ScrollView
            {...scrollProps}
            keyboardShouldPersistTaps="handled"
            scrollIndicatorInsets={{ top: contentTop }}
            contentContainerStyle={{
              paddingTop: contentTop,
              paddingHorizontal: layout.gutter,
              paddingBottom: (lift ? 0 : insets.bottom) + layout.section,
              gap: layout.section,
            }}>
            {/* The card as the shelf will show it, changing as you type. */}
            <View style={{ alignItems: 'center', paddingTop: space[2] }} aria-hidden>
              <BagCard
                tone={bag.tone}
                texture={bag.texture}
                days={e.roastedDaysAgo - (bag.frozenDays ?? 0)}
                state={e.frozen ? 'Frozen' : resting ? 'Still resting' : 'In its window'}
                stateTone={e.frozen || resting ? 'neutral' : 'positive'}
                name={e.name.trim() ? (e.name.trim() === bag.name ? bag.short : shortName(e.name)) : 'Your coffee'}
                detail={`${e.roaster.trim() || 'Roaster'} · ${grams(Math.min(e.left, e.weight))} left`}
              />
            </View>

            <View style={{ gap: space[2.5] }}>
              <TextField
                inputRef={roasterRef}
                label="Roaster"
                value={e.roaster}
                onChangeText={(roaster) => set({ roaster })}
                placeholder="Who roasted it"
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => nameRef.current?.focus()}
                error={errors.roaster}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {roasters.map((r) => (
                  <Chip key={r} selected={e.roaster === r} onPress={() => set({ roaster: r })}>
                    {r}
                  </Chip>
                ))}
              </View>
            </View>
            <TextField
              inputRef={nameRef}
              label="Coffee"
              value={e.name}
              onChangeText={(name) => set({ name })}
              placeholder="The name on the bag"
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => originRef.current?.focus()}
              error={errors.name}
            />
            <TextField
              inputRef={originRef}
              label="Origin (optional)"
              value={e.origin}
              onChangeText={(origin) => set({ origin })}
              placeholder="e.g. Huila, Colombia"
              autoCapitalize="words"
              returnKeyType="done"
            />
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Roasted</Text>
              <RoastedChoice value={e.roastedDaysAgo} onChange={(roastedDaysAgo) => set({ roastedDaysAgo })} />
            </View>
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Size</Text>
              <SizeChoice value={e.weight} onChange={(weight) => set({ weight })} />
            </View>
            <TextField
              label="Left"
              value={String(e.left)}
              onChangeText={(t) => set({ left: parseInt(t.replace(/\D/g, ''), 10) || 0 })}
              keyboardType="number-pad"
              returnKeyType="done"
              hint={`Grams of beans, out of ${grams(e.weight)}. Each brew takes its dose off.`}
            />
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Usually brewed on</Text>
              <MethodChoice value={e.usual} onChange={(usual) => set({ usual })} />
            </View>
            <TextField
              label="Tasting notes (optional)"
              value={e.notes}
              onChangeText={(notes) => set({ notes })}
              placeholder="Raspberry, hibiscus, cacao nib"
              hint="Separate them with commas."
              returnKeyType="done"
            />
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Kept in</Text>
              <ChoiceGroup
                label="Kept in"
                value={e.frozen ? 'frozen' : 'shelf'}
                onChange={(v) => set({ frozen: v === 'frozen' })}
                options={[
                  { value: 'shelf', label: 'Shelf' },
                  { value: 'frozen', label: 'Freezer' },
                ]}
              />
              <Text variant="meta">
                {e.frozen ? 'Its days off roast stop counting until you take it out.' : 'Freeze a whole bag to keep it at its age.'}
              </Text>
            </View>
          </Animated.ScrollView>

          <SheetHeader
            title="Edit bag"
            scrollY={scrollY}
            top={top}
            close={{ label: 'Close without saving', onPress: () => router.back() }}
            confirm={{ label: 'Save changes', onPress: submit }}
          />
        </View>
      </View>
    </Surface>
  );
}
