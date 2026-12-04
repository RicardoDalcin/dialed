// PROTO:finish-bag — "Nudge": the app asks. When a bag is down to less than a brew, the
// page leads with "Finished it?"; one tap moves it, with Undo in place. A bag with more in
// it only has a quiet "Finished it early?" at the end.
import { Button, Card, Chip, Text, layout, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { grams } from '@/data/format';
import { setLeft, type Bag } from '@/data/sample';

import { BagPage } from './page';
import { bagStory, brewsLeftWords, doseOf, useFinish } from './shared';

type Step = 'ask' | 'more' | 'done';

export function NudgeVersion({ bag, onBack, bottom }: { bag: Bag; onBack: () => void; bottom: number }) {
  const low = bag.left < doseOf(bag);
  // A bag with more in it is only asked when you start it.
  const [early, setEarly] = useState(false);
  // Kept once finished, so the card can offer Undo where it was.
  const [step, setStep] = useState<Step>('ask');
  const card = <Nudge bag={bag} early={!low} step={step} setStep={setStep} onDismiss={() => setEarly(false)} />;

  // A low bag is asked at the top; any other only at the end, once you start it.
  return (
    <BagPage
      bag={bag}
      onBack={onBack}
      bottom={bottom}
      lead={low ? card : null}
      end={
        low ? null : early || step === 'done' ? (
          card
        ) : (
          <Button variant="plain" onPress={() => setEarly(true)} style={{ alignSelf: 'center', marginTop: layout.section }}>
            Finished it early?
          </Button>
        )
      }
    />
  );
}

function Nudge({
  bag,
  early,
  step,
  setStep,
  onDismiss,
}: {
  bag: Bag;
  early: boolean;
  step: Step;
  setStep: (s: Step) => void;
  onDismiss: () => void;
}) {
  const router = useRouter();
  const finish = useFinish(bag);
  const [undo, setUndo] = useState<() => void>();
  const dose = doseOf(bag);
  const margin = early ? layout.section : 22;

  if (step === 'done') {
    return (
      <Card style={{ marginTop: margin, gap: space[3] }} aria-live="polite">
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
      </Card>
    );
  }

  if (step === 'more') {
    return (
      <Card style={{ marginTop: margin, gap: space[3] }}>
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
      </Card>
    );
  }

  return (
    <Card style={{ marginTop: margin, gap: space[3] }}>
      <Text variant="bodyLarge" color="strong">
        {early
          ? `Finish it with ${grams(bag.left)} still in it?`
          : `About ${grams(bag.left)} left: ${brewsLeftWords(bag)}. Finished it?`}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] }}>
        <Button
          variant="primary"
          icon="check"
          onPress={() => {
            const undoFinish = finish({}, false);
            setUndo(() => undoFinish);
            setStep('done');
          }}>
          {early ? 'Yes, finish it' : 'Yes, it’s empty'}
        </Button>
        <Button variant="plain" onPress={early ? onDismiss : () => setStep('more')}>
          {early ? 'Not yet' : 'There’s more'}
        </Button>
      </View>
    </Card>
  );
}
