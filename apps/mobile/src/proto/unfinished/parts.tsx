// PROTO:unfinished — pieces the three versions share: the floating sheet, and answering one draft. Delete with src/proto.
import {
  Button,
  ChoiceGroup,
  Chip,
  Icon,
  StarRating,
  Surface,
  Text,
  color,
  layout,
  motion,
  radii,
  ratingWords,
  space,
  tones,
} from '@dialed/native-ui';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Acidity } from '@/data/advice';
import { daysOffRoast, grams, sortBags } from '@/data/format';
import type { Entry } from '@/data/journal';
import { openBags, type Bag } from '@/data/sample';

import { ChoiceSheet } from '../brew-loop/choice-sheet';
import { Portal } from '../portal';
import { discard, missingOf, pickBag, question, rate } from './store';

/** A cream sheet floating over a scrim; the scrim closes it (forms.md: nothing opens inline). */
export function Floating(props: { label: string; onClose: () => void; children: ReactNode }) {
  return (
    <Portal>
      <FloatingSheet {...props} />
    </Portal>
  );
}

function FloatingSheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: motion.duration.base, easing: motion.easeOut, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [t]);
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: t }}>
        <Pressable aria-label="Close" onPress={onClose} style={{ flex: 1, backgroundColor: color.scrim }} />
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          left: space[2],
          right: space[2],
          bottom: Math.max(insets.bottom, space[2]),
          opacity: t,
          transform: reduce ? [] : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) }],
        }}>
        <Surface tone="cream" role="dialog" aria-label={label} style={{ borderRadius: radii.sheet, padding: layout.cardPadding, gap: space[3] }}>
          {children}
        </Surface>
      </Animated.View>
    </View>
  );
}

/** The method's icon in a disc of its tone. */
export function MethodDisc({ entry }: { entry: Entry }) {
  return (
    <Surface tone={entry.method.tone} style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={entry.method.kind} size={20} color={tones[entry.method.tone].text} />
    </Surface>
  );
}

const acidityOptions = [
  { value: 'sour', label: 'Sour' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'bitter', label: 'Bitter' },
] as const;

export type Done = { words: string; undo: () => void };

/**
 * Answers what one draft is missing, in place: bag chips first, then stars.
 * A brew missing both asks for the bag, then the rating.
 */
export function Answer({ entry, onDone }: { entry: Entry; onDone: (d: Done) => void }) {
  const [more, setMore] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [acidity, setAcidity] = useState<Acidity | null>(null);
  const missing = missingOf(entry);
  const bags = sortBags(openBags);
  const likely = bags.filter((b) => b.usual === entry.method.id).concat(bags.filter((b) => b.usual !== entry.method.id)).slice(0, 2);

  const choose = (b: Bag) => {
    const undo = pickBag(entry, b);
    // A draft missing both moves on to its rating; the parent re-renders with the same entry.
    if (missing === 'bag') onDone({ words: `Logged under ${b.short}. ${grams(entry.method.dose)} came off the bag.`, undo });
  };

  if (missing === 'bag' || missing === 'both') {
    return (
      <View style={{ gap: space[3] }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {likely.map((b) => (
            <Chip key={b.id} onPress={() => choose(b)}>
              {b.short}
            </Chip>
          ))}
          <Chip onPress={() => setMore(true)}>Another bag</Chip>
        </View>
        <ThrowAway entry={entry} onDone={onDone} />
        {more ? (
          <Portal>
            <ChoiceSheet
              title="Which bag was it?"
              options={bags.map((b) => ({ key: b.id, title: b.short, detail: `${b.roaster} · ${grams(b.left)} left · ${daysOffRoast(b)} days`, tone: b.tone }))}
              onPick={(k) => {
                setMore(false);
                const b = bags.find((x) => x.id === k);
                if (b) choose(b);
              }}
              onClose={() => setMore(false)}
            />
          </Portal>
        ) : null}
      </View>
    );
  }

  return (
    <View style={{ gap: space[3] }}>
      <View>
        <StarRating value={rating} onChange={setRating} label="How it tasted" />
        <Text variant="label" color="muted" style={{ marginTop: space[1] }}>
          {rating ? ratingWords[rating - 1] : 'Tap a star'}
        </Text>
      </View>
      {rating ? (
        <>
          <ChoiceGroup options={acidityOptions} value={acidity} onChange={setAcidity} label="Acidity" />
          <Button
            variant="primary"
            icon="check"
            onPress={() => onDone({ words: `Rated ${rating} ★. It’s in your Journal now.`, undo: rate(entry, rating, acidity) })}
            style={{ alignSelf: 'stretch' }}>
            Save rating
          </Button>
        </>
      ) : (
        <ThrowAway entry={entry} onDone={onDone} />
      )}
    </View>
  );
}

function ThrowAway({ entry, onDone }: { entry: Entry; onDone: (d: Done) => void }) {
  return (
    <Button variant="plain" size="sm" onPress={() => onDone({ words: `Threw away the ${entry.method.name}.`, undo: discard(entry) })} style={{ alignSelf: 'flex-start' }}>
      Throw it away
    </Button>
  );
}

/** The sentence a draft asks, with its method disc. */
export function Question({ entry }: { entry: Entry }) {
  return (
    <View style={{ flexDirection: 'row', gap: space[3], alignItems: 'flex-start' }}>
      <MethodDisc entry={entry} />
      <Text variant="bodyLarge" style={{ flex: 1 }}>
        {question(entry)}
      </Text>
    </View>
  );
}

/** "Logged under Pink Bourbon. · Undo" after answering. */
export function DoneRow({ done, onUndo, next }: { done: Done; onUndo: () => void; next?: () => void }) {
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <Text variant="bodyLarge" style={{ flex: 1 }} aria-live="polite">
          {done.words}
        </Text>
        <Button
          variant="plain"
          onPress={() => {
            done.undo();
            onUndo();
          }}>
          Undo
        </Button>
      </View>
      {next ? (
        <Button icon="arrow" onPress={next} style={{ alignSelf: 'flex-start' }}>
          Next one
        </Button>
      ) : null}
    </View>
  );
}
