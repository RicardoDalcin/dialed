// PROTO:brew-loop — "Receipt": after saving, a page of what the brew changed. Delete with src/proto.
import { Button, Card, Chip, IconButton, Surface, Text, Texture, formatClock, layout, space } from '@dialed/native-ui';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grams, sortBags } from '@/data/format';
import { openBags, type Method } from '@/data/sample';

import { brewsLeftWords, planFor, score, type Saved } from './store';

export function Receipt({
  saved,
  method,
  onDone,
  onUndo,
  onOpen,
  onRelink,
}: {
  saved: Saved;
  method: Method;
  onDone: () => void;
  onUndo: () => void;
  onOpen: () => void;
  onRelink: (bagId: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const { bag, entry, leftBefore, leftAfter, n } = saved;
  const plan = planFor(bag?.id, method.id);
  const left = useCountDown(leftBefore, leftAfter);

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: 200 + insets.bottom }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="close" label="Done" onPress={onDone} />
        </View>

        {bag ? (
          <Card tone={bag.tone} style={{ marginTop: 12, minHeight: 220, justifyContent: 'flex-end', gap: space[1] }}>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
              {/* The bag's own tonal checker, as on its card on Home. */}
              <Texture id={bag.texture} />
            </View>
            <Text variant="meta">{bag.short} left</Text>
            <Text variant="figure" aria-label={`${leftAfter} grams left`}>
              {grams(left ?? 0)}
            </Text>
            <Text variant="body">That’s {brewsLeftWords(bag)}.</Text>
          </Card>
        ) : (
          <Card style={{ marginTop: 12, gap: 12 }}>
            <Text variant="bodyLarge" color="strong">
              Saved without a bag
            </Text>
            <Text variant="body">It waits on Home until you say which one it was. Picking it takes the {grams(method.dose)} off that bag.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {sortBags(openBags).map((b) => (
                <Chip key={b.id} onPress={() => onRelink(b.id)}>
                  {b.short}
                </Chip>
              ))}
            </View>
          </Card>
        )}

        <Text variant="bodyLarge" style={{ marginTop: layout.section }}>
          {n && bag
            ? `Saved as brew No. ${n} of ${bag.short}.`
            : entry.rating
              ? 'Saved to your Journal.'
              : 'Saved. I’ll ask how it was in 10 minutes.'}
        </Text>

        <View style={{ flexDirection: 'row', gap: layout.gap, marginTop: 12 }}>
          <Fact label="Rating" value={entry.rating ? `★ ${score(entry.rating)}` : 'Later'} />
          <Fact label="Grind" value={String(entry.grind)} />
          <Fact label="Time" value={formatClock(entry.seconds)} />
        </View>

        {plan ? (
          <Card style={{ marginTop: layout.gap, gap: space[1] }}>
            <Text variant="label" color="accent">
              Next time
            </Text>
            <Text variant="body">{plan.why}. It’s waiting on the timer.</Text>
          </Card>
        ) : null}
      </ScrollView>

      <View style={{ position: 'absolute', left: layout.gutter, right: layout.gutter, bottom: Math.max(insets.bottom, 12), gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: layout.gap }}>
          <Button onPress={onOpen} style={{ flex: 1 }}>
            Open in Journal
          </Button>
          <Button onPress={onUndo} style={{ flex: 1 }}>
            Undo save
          </Button>
        </View>
        <Button variant="primary" size="lg" icon="check" onPress={onDone} style={{ alignSelf: 'stretch' }}>
          Done
        </Button>
      </View>
    </Surface>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1, gap: space[0.5] }}>
      <Text variant="meta">{label}</Text>
      <Text variant="bodyLarge" color="strong" tabular>
        {value}
      </Text>
    </Card>
  );
}

/** Counts the grams down once, so you see the dose come off. Reduce Motion shows the result. */
function useCountDown(from?: number, to?: number) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce || from === undefined ? to : from);
  useEffect(() => {
    if (reduce || from === undefined || to === undefined) return;
    const start = Date.now();
    const dur = 400;
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      setV(Math.round(from + (to - from) * e));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    // A beat after the page lands, so the eye is on the number.
    const id = setTimeout(() => (raf = requestAnimationFrame(tick)), 250);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(raf);
    };
  }, [from, to, reduce]);
  return v;
}
