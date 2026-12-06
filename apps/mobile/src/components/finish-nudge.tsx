// Finishing a bag by being asked: under one brew left, the bag page leads with "Finished it?";
// any other bag has a quiet "Finished it early?" at the end. Undo stays in place once it's done.
import { Button, Card, Chip, Text, layout, motion, radii, space } from '@dialed/native-ui';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, { Easing, Keyframe, LinearTransition, ReduceMotion } from 'react-native-reanimated';

import { bagStory, brewsLeftWords, doseOf, finishBag } from '@/data/beans';
import { grams } from '@/data/format';
import { setLeft, type Bag } from '@/data/sample';

export type FinishStep = 'ask' | 'more' | 'done';

// On web, reanimated's `entering` leaves the element hidden, so the motion is native only.
const native = Platform.OS !== 'web';
const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

/** The card arriving: rises 8pt and fades in. Reduce Motion keeps only the fade. */
const cardIn = native
  ? new Keyframe({
      0: { opacity: 0, transform: [{ translateY: 8 }, { scale: 0.98 }] },
      100: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }], easing: easeOut },
    })
      .duration(motion.duration.base)
      .reduceMotion(ReduceMotion.System)
  : undefined;

/** A new step's words, after the card has started to resize. */
const stepIn = native
  ? new Keyframe({
      0: { opacity: 0, transform: [{ translateY: 4 }] },
      100: { opacity: 1, transform: [{ translateY: 0 }], easing: easeOut },
    })
      .duration(200)
      .delay(60)
      .reduceMotion(ReduceMotion.System)
  : undefined;

/** The card and everything under it move to their new place instead of jumping. */
export const reflow = native ? LinearTransition.duration(motion.duration.base).easing(easeOut).reduceMotion(ReduceMotion.System) : undefined;

export function FinishNudge({
  bag,
  early,
  step,
  setStep,
  onDismiss,
  onSized,
}: {
  bag: Bag;
  /** True for a bag with more than a brew in it, asked only once you tap "Finished it early?". */
  early: boolean;
  step: FinishStep;
  setStep: (s: FinishStep) => void;
  onDismiss: () => void;
  /** Called whenever the card takes its size: when it appears and after each step. */
  onSized?: () => void;
}) {
  const router = useRouter();
  const [undo, setUndo] = useState<() => void>();
  const dose = doseOf(bag);

  let body;
  if (step === 'done') {
    body = (
      <>
        <Text variant="bodyLarge" color="strong">
          {bag.short} is in Finished.
        </Text>
        <Text variant="body" color="muted">
          {bagStory(bag)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] }}>
          <Button onPress={() => router.navigate('/beans')}>Back to Shelf</Button>
          <Button
            variant="plain"
            onPress={() => {
              undo?.();
              setUndo(undefined);
              setStep('ask');
            }}>
            Undo
          </Button>
        </View>
      </>
    );
  } else if (step === 'more') {
    body = (
      <>
        <Text variant="bodyLarge" color="strong">
          How much is left?
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          <Chip onPress={() => setLeft(bag.id, dose)}>Enough for one</Chip>
          <Chip onPress={() => setLeft(bag.id, dose * 3)}>A few brews</Chip>
          <Chip onPress={() => setLeft(bag.id, Math.round(bag.weight / 2))}>About half</Chip>
        </View>
        <Button variant="plain" onPress={() => setStep('ask')} style={{ alignSelf: 'flex-start' }}>
          Back
        </Button>
      </>
    );
  } else {
    body = (
      <>
        <Text variant="bodyLarge" color="strong">
          {early ? `Finish it with ${grams(bag.left)} still in it?` : `About ${grams(bag.left)} left: ${brewsLeftWords(bag)}. Finished it?`}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] }}>
          <Button
            variant="primary"
            icon="check"
            onPress={() => {
              // The haptic lands with the card turning into "is in Finished", the same frame.
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              setUndo(() => finishBag(bag));
              setStep('done');
            }}>
            {early ? 'Yes, finish it' : 'Yes, it’s empty'}
          </Button>
          <Button variant="plain" onPress={early ? onDismiss : () => setStep('more')}>
            {early ? 'Not yet' : 'There’s more'}
          </Button>
        </View>
      </>
    );
  }

  return (
    // Clipped to the card's corners, so growing reveals the new step instead of the card snapping taller.
    <Animated.View entering={cardIn} layout={reflow} onLayout={onSized} style={{ marginTop: early ? layout.section : 22, borderRadius: radii.xl, overflow: 'hidden' }}>
      <Card aria-live={step === 'done' ? 'polite' : undefined}>
        {/* Keyed by step, so each step's words fade in as the card resizes around them. */}
        <Animated.View key={step} entering={stepIn} style={{ gap: space[3] }}>
          {body}
        </Animated.View>
      </Card>
    </Animated.View>
  );
}
