// PROTO:finish-bag — "Gauge": you keep the grams honest, and finishing is just reaching
// zero. A "What's left" card replaces the grams tag; Empty asks to move it to Finished.
import { Button, Card, Chip, Text, TextField, color, radii, space } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import { grams } from '@/data/format';
import { methodById, setLeft, type Bag } from '@/data/sample';

import { BagPage } from './page';
import { bagStory, brewsLeftWords, doseOf, useFinish } from './shared';

export function GaugeVersion({ bag, onBack, bottom }: { bag: Bag; onBack: () => void; bottom: number }) {
  return <BagPage bag={bag} onBack={onBack} bottom={bottom} hideLeft lead={<Gauge bag={bag} />} />;
}

function Gauge({ bag }: { bag: Bag }) {
  const finish = useFinish(bag);
  const [weighing, setWeighing] = useState(false);
  // What was left before Empty, so "Not yet" can put it back.
  const [before, setBefore] = useState<number>();
  const dose = doseOf(bag);
  const method = methodById(bag.usual)?.name ?? 'brew';
  const presets = [
    { label: 'Full', g: bag.weight },
    { label: 'About half', g: Math.round(bag.weight / 2) },
    { label: `One ${method}`, g: dose },
    { label: 'Empty', g: 0 },
  ];
  const set = (g: number) => {
    if (g === 0 && bag.left > 0) setBefore(bag.left);
    setWeighing(false);
    setLeft(bag.id, g);
  };

  if (bag.left === 0) {
    return (
      <Card style={{ marginTop: 22, gap: space[3] }}>
        <Text variant="label" role="heading">
          What’s left
        </Text>
        <Text variant="bodyLarge" color="strong">
          Empty. Move it to Finished?
        </Text>
        <Text variant="body" color="muted">
          {bagStory(bag)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] }}>
          <Button variant="primary" icon="check" onPress={() => finish()}>
            Finish bag
          </Button>
          <Button variant="plain" onPress={() => set(before ?? dose)}>
            Not yet
          </Button>
        </View>
      </Card>
    );
  }

  return (
    <Card style={{ marginTop: 22, gap: space[3] }}>
      <Text variant="label" role="heading">
        What’s left
      </Text>
      <View style={{ gap: space[1] }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space[1.5] }}>
          <Text variant="figure" color="strong" tabular>
            {bag.left}
          </Text>
          <Text variant="body" color="muted" tabular>
            g of {grams(bag.weight)}
          </Text>
        </View>
        <Text variant="meta" tabular>
          Enough for {brewsLeftWords(bag)}.
        </Text>
      </View>
      <View
        role="progressbar"
        aria-label="Grams left"
        aria-valuenow={bag.left}
        aria-valuemin={0}
        aria-valuemax={bag.weight}
        style={{ height: 10, borderRadius: radii.full, backgroundColor: color.divider, overflow: 'hidden' }}>
        <View style={{ width: `${(bag.left / bag.weight) * 100}%`, height: '100%', borderRadius: radii.full, backgroundColor: color.primary }} />
      </View>
      <View role="radiogroup" aria-label="Set what's left" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {presets.map((p) => (
          <Chip key={p.label} selected={!weighing && bag.left === p.g} onPress={() => set(p.g)}>
            {p.label}
          </Chip>
        ))}
        <Chip selected={weighing} onPress={() => setWeighing(!weighing)}>
          Weigh it
        </Chip>
      </View>
      {weighing ? (
        <TextField
          label="Grams left"
          keyboardType="number-pad"
          placeholder={String(bag.left)}
          autoFocus
          returnKeyType="done"
          hint="Just the beans, without the bag."
          onSubmitEditing={(e) => {
            const n = parseInt(e.nativeEvent.text, 10);
            if (n >= 0) set(n);
          }}
        />
      ) : null}
    </Card>
  );
}
