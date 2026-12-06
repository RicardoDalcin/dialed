import {
  Button,
  Card,
  ChoiceGroup,
  Composer,
  Icon,
  IconButton,
  StarRating,
  Surface,
  Text,
  Texture,
  formatClock,
  layout,
  motion,
  radii,
  ratingWords,
  tones,
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

import { ChoiceSheet } from '@/components/choice-sheet';
import { suggest, tasteWords, type Acidity, type Body, type Recipe } from '@/data/advice';
import {
  chooseBag,
  currentBrew,
  makeUsual,
  planFor,
  recipeLine,
  saveBrew,
  setPlan,
  useBrewState,
  usualOf,
} from '@/data/brew';
import { daysOffRoast, grams, sortBags } from '@/data/format';
import { bagById, methodById, methods, openBags, type Bag, type Method } from '@/data/sample';

const acidityOptions = [
  { value: 'sour', label: 'Sour' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'bitter', label: 'Bitter' },
] as const;

const bodyOptions = [
  { value: 'weak', label: 'Weak' },
  { value: 'right', label: 'Right' },
  { value: 'strong', label: 'Strong' },
] as const;

export default function TasteScreen() {
  const { method: id, time } = useLocalSearchParams<{ method: string; time?: string }>();
  const method = methodById(id ?? '') ?? methods[0]!;
  const seconds = Number(time);
  return <Taste method={method} seconds={Number.isFinite(seconds) ? seconds : undefined} />;
}

function Taste({ method, seconds }: { method: Method; seconds?: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [rating, setRating] = useState<number | null>(null);
  const [acidity, setAcidity] = useState<Acidity | null>(null);
  const [body, setBody] = useState<Body | null>(null);
  const [note, setNote] = useState('');
  const [picking, setPicking] = useState(false);
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));
  useBrewState();

  // The brew the timer just ran; opened on its own (from a notification, say), the method's usual.
  const brew = currentBrew()?.methodId === method.id ? currentBrew() : undefined;
  const recipe = brew?.recipe ?? usualOf(method);
  const bag = brew?.bagId ? bagById(brew.bagId) : undefined;

  /** Saves and goes back to Home, which confirms it with Undo. Later saves it unrated. */
  const save = (rated: boolean) => {
    saveBrew({
      method,
      bagId: bag?.id,
      recipe,
      source: brew?.source,
      seconds,
      rating: rated ? rating : null,
      acidity: rated ? acidity : null,
      body: rated ? body : null,
      note,
    });
    close();
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: 24 }}>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 420 }}>
            <Texture id="c-taste-bg" fade />
          </View>

          <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, zIndex: 1 }}>
            <IconButton icon="close" label="Close without saving" onPress={close} glass />
            <View style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name={method.kind} size={20} />
              <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
                {method.name}
              </Text>
              {/* The time never truncates; a long brewer name does. */}
              {seconds !== undefined ? (
                <Text variant="label" tabular>
                  · {formatClock(seconds)}
                </Text>
              ) : null}
            </View>
            <Button size="sm" onPress={() => save(false)} accessibilityHint="Saves the brew now, to rate it later">
              Later
            </Button>
          </View>

          <Text variant="display" role="heading" style={{ marginTop: 18, marginBottom: 6 }}>
            How did that one taste?
          </Text>
          {/* Which bag and recipe this was, so the brew lands on the right bag. */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, minHeight: 44 }}>
            {bag ? <Surface tone={bag.tone} style={{ width: 16, height: 16, borderRadius: radii.full }} /> : null}
            <Text variant="meta" tabular numberOfLines={1} style={{ flexShrink: 1 }}>
              {bag ? `${bag.short} · ` : 'No bag · '}
              {recipeLine(method, recipe)}
            </Text>
            <Button variant="plain" size="sm" onPress={() => setPicking(true)}>
              {bag ? 'Change' : 'Pick bag'}
            </Button>
          </View>
          <StarRating value={rating} onChange={setRating} label="How it tasted" />
          <Text variant="label" color="muted" style={{ marginTop: 8 }}>
            {rating ? ratingWords[rating - 1] : 'Tap a star'}
          </Text>

          <Text variant="bodyLarge" style={{ marginTop: 24, marginBottom: 10 }}>
            Was it more…
          </Text>
          <ChoiceGroup options={acidityOptions} value={acidity} onChange={setAcidity} label="Acidity" />
          <Text variant="bodyLarge" style={{ marginTop: 24, marginBottom: 10 }}>
            And the body?
          </Text>
          <ChoiceGroup options={bodyOptions} value={body} onChange={setBody} label="Body" />

          {acidity && body ? (
            <NextTime method={method} bag={bag} recipe={recipe} rating={rating} acidity={acidity} body={body} />
          ) : (
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 28, alignItems: 'flex-start' }}>
              {/* The method's own color stands in for "me": the app replying. */}
              <Surface
                tone={method.tone}
                style={{ width: 32, height: 32, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                <Icon name={method.kind} size={20} color={tones[method.tone].text} />
              </Surface>
              <Text variant="bodyLarge" aria-live="polite" style={{ flex: 1 }}>
                Tell me how it tasted and I’ll say what to change next time.
              </Text>
            </View>
          )}
        </ScrollView>

        <Composer
          value={note}
          onChangeText={setNote}
          placeholder="Add a note…"
          onSend={() => save(true)}
          sendLabel="Save brew"
          style={{ marginHorizontal: 12, marginBottom: Math.max(insets.bottom, 12) }}
        />
      </KeyboardAvoidingView>

      <ChoiceSheet
        open={picking}
        title="Which bag was it?"
        options={[
          ...sortBags(openBags).map((b) => ({
            key: b.id,
            title: b.short,
            detail: `${b.roaster} · ${grams(b.left)} left · ${daysOffRoast(b)} days`,
            tone: b.tone,
            selected: b.id === bag?.id,
          })),
          { key: '', title: 'No bag', detail: 'It waits on its page until you pick one', selected: !bag },
        ]}
        onPick={(k) => {
          // The recipe is what was brewed, so it stays.
          chooseBag(method, k || undefined, true);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </Surface>
  );
}

/**
 * One change for the next brew. "Use next time" saves it as the plan for this
 * bag, and the timer starts from it. A brew that was right can become the usual.
 */
function NextTime({
  method,
  bag,
  recipe,
  rating,
  acidity,
  body,
}: {
  method: Method;
  bag?: Bag;
  recipe: Recipe;
  rating: number | null;
  acidity: Acidity;
  body: Body;
}) {
  const change = suggest(recipe, acidity, body);
  const planned = planFor(bag?.id, method.id);
  const [undoUsual, setUndoUsual] = useState<(() => void) | null>(null);
  const isUsual = (['dose', 'water', 'grind'] as const).every((k) => usualOf(method)[k] === recipe[k]);
  // It appears as the second question is answered: it rises a little instead of popping in.
  const reduce = useReducedMotion();
  const [enter] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: motion.duration.base,
      easing: motion.easeOut,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [enter]);

  let action = null;
  if (change.what === 'keep') {
    if (undoUsual)
      action = (
        <Done
          text={`Your ${method.name} usual is now grind ${recipe.grind}.`}
          onUndo={() => {
            undoUsual();
            setUndoUsual(null);
          }}
        />
      );
    else if (!isUsual && (rating ?? 0) >= 4)
      action = (
        <Button icon="check" onPress={() => setUndoUsual(() => makeUsual(method, recipe))} style={{ alignSelf: 'flex-start' }}>
          Make it your usual
        </Button>
      );
  } else if (planned) {
    action = <Done text={`Set for your next ${bag ? bag.short : method.name}.`} onUndo={() => setPlan(bag?.id, method.id, undefined)} />;
  } else {
    action = (
      <Button
        icon="check"
        onPress={() => setPlan(bag?.id, method.id, { ...change.next, why: `${change.short}, after a ${tasteWords(acidity, body)} cup` })}
        style={{ alignSelf: 'flex-start' }}>
        Use next time
      </Button>
    );
  }

  return (
    <Animated.View
      style={{
        marginTop: 28,
        opacity: enter,
        transform: reduce ? [] : [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
      }}>
      <Card style={{ gap: 12 }}>
        <Text variant="label" color="accent">
          {change.what === 'keep' ? 'Keep it' : 'Next time'}
        </Text>
        <Text variant="bodyLarge" color="strong" tabular>
          {change.short}
        </Text>
        <Text variant="body" aria-live="polite">
          {change.sentence}
        </Text>
        {action}
      </Card>
    </Animated.View>
  );
}

function Done({ text, onUndo }: { text: string; onUndo: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
      <Text variant="body" aria-live="polite" style={{ flex: 1 }}>
        {text}
      </Text>
      <Button variant="plain" onPress={onUndo}>
        Undo
      </Button>
    </View>
  );
}
