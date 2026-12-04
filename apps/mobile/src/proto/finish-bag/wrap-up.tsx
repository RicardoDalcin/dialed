// PROTO:finish-bag — "Wrap-up": finishing is a moment. A button at the end of the bag page
// opens a closing page: the bag's story, "Buy it again?", a note, then Move to Finished.
import { Button, ChoiceGroup, IconButton, Surface, Text, TextField, Texture, layout, radii, space } from '@dialed/native-ui';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Again } from '@/data/beans';
import type { Bag } from '@/data/sample';

import { BagPage } from './page';
import { bagStory, stillIn, useFinish } from './shared';

// On web, reanimated's `entering` leaves the element hidden; skip it there.
const native = Platform.OS !== 'web';
const enter = native ? FadeIn.duration(200).reduceMotion(ReduceMotion.System) : undefined;
const exit = native ? FadeOut.duration(150).reduceMotion(ReduceMotion.System) : undefined;

export function WrapUpVersion({ bag, onBack, bottom, onCover }: { bag: Bag; onBack: () => void; bottom: number; onCover: (on: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const show = (on: boolean) => {
    setOpen(on);
    onCover(on);
  };
  return (
    <View style={{ flex: 1 }}>
      <BagPage
        bag={bag}
        onBack={onBack}
        bottom={bottom}
        end={
          <Button onPress={() => show(true)} style={{ alignSelf: 'stretch', marginTop: layout.section }}>
            Finish this bag
          </Button>
        }
      />
      {open ? <WrapUp bag={bag} onClose={() => show(false)} /> : null}
    </View>
  );
}

function WrapUp({ bag, onClose }: { bag: Bag; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const finish = useFinish(bag);
  const [again, setAgain] = useState<Again | null>(null);
  const [note, setNote] = useState('');
  const left = stillIn(bag);

  return (
    <Animated.View entering={enter} exiting={exit} style={StyleSheet.absoluteFill}>
      <Surface tone="cream" style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: layout.section, gap: layout.section }}>
            <View style={{ height: 56, flexDirection: 'row', alignItems: 'center' }}>
              <IconButton icon="close" label="Keep it open" onPress={onClose} />
            </View>

            <View style={{ gap: space[3] }}>
              {/* The bag's own checker, as a sign-off. */}
              <Surface tone={bag.tone} style={{ height: 96, borderRadius: radii.lg, overflow: 'hidden' }} aria-hidden>
                <Texture id={bag.texture} />
              </Surface>
              <Text variant="meta">{bag.roaster}</Text>
              <Text variant="title" color="strong" role="heading">
                That’s the last of the {bag.short}.
              </Text>
              <Text variant="bodyLarge">{bagStory(bag)}</Text>
              {left ? (
                <Text variant="body" color="muted">
                  {left} It moves to Finished all the same.
                </Text>
              ) : null}
            </View>

            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Would you buy it again?</Text>
              <ChoiceGroup
                label="Would you buy it again?"
                value={again}
                onChange={setAgain}
                options={[
                  { value: 'yes', label: 'Yes' },
                  { value: 'maybe', label: 'Maybe' },
                  { value: 'no', label: 'No' },
                ]}
              />
            </View>

            <TextField
              label="Anything to remember? (optional)"
              value={note}
              onChangeText={setNote}
              placeholder="Better on the V60 than as espresso"
              returnKeyType="done"
              hint="Tap the bag under Finished to see it."
            />
          </ScrollView>
          <View style={{ paddingHorizontal: layout.gutter, paddingTop: space[2], paddingBottom: Math.max(insets.bottom, space[3]) }}>
            <Button
              variant="primary"
              size="lg"
              icon="check"
              onPress={() => finish({ again: again ?? undefined, note: note.trim() || undefined })}
              style={{ alignSelf: 'stretch' }}>
              Move to Finished
            </Button>
          </View>
        </KeyboardAvoidingView>
      </Surface>
    </Animated.View>
  );
}
