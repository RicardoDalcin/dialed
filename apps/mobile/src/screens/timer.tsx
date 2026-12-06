import {
  Button,
  CheckerField,
  Icon,
  IconButton,
  PressableScale,
  Surface,
  Text,
  TimerDial,
  formatClock,
  layout,
  motion,
  radii,
  space,
  tones,
  type BoldTone,
} from '@dialed/native-ui';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

import { ChoiceSheet } from '@/components/choice-sheet';
import {
  beginBrew,
  chooseBag,
  chooseRecipe,
  currentBrew,
  recipeLine,
  recipeOptions,
  useBrewState,
} from '@/data/brew';
import { daysOffRoast, grams, sortBags } from '@/data/format';
import { bagById, brewLength, methodById, openBags, type Method } from '@/data/sample';
import { useBrewTimer } from '@/hooks/use-brew-timer';

/** The two rows above Start: tall enough for both, so starting the timer moves nothing. */
const TOP_H = 132;

export default function TimerScreen() {
  const { method: id } = useLocalSearchParams<{ method: string }>();
  const method = methodById(id ?? '');
  const router = useRouter();
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));

  if (!method) return <UnknownMethod onClose={close} />;
  return (
    <Timer
      method={method}
      onClose={close}
      onFinish={(elapsed) =>
        router.replace({ pathname: '/taste/[method]', params: { method: method.id, time: String(Math.round(elapsed)) } })
      }
    />
  );
}

function Timer({ method, onClose, onFinish: finish }: { method: Method; onClose: () => void; onFinish: (elapsed: number) => void }) {
  // The screen stays on for the whole brew. Deactivating can race activation (web, Android): don't throw.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const timer = useBrewTimer();
  const { elapsed, phase } = timer;
  useBrewState();
  // A fresh brew each time the timer opens: the likely bag, from its plan or the usual.
  const [started] = useState(() => beginBrew(method));
  const brew = currentBrew() ?? started;
  const bag = brew.bagId ? bagById(brew.bagId) : undefined;
  const [picking, setPicking] = useState<'bag' | 'recipe' | null>(null);
  // 0 while ready, 1 once started: the rows above Start cross-fade into "Up next".
  const [running] = useState(() => new Animated.Value(0));
  const isStarted = phase !== 'ready';
  useEffect(() => {
    Animated.timing(running, {
      toValue: isStarted ? 1 : 0,
      duration: motion.duration.base,
      easing: motion.easeOut,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [isStarted, running]);
  const options = recipeOptions(method, bag);
  const picked = options.find((o) => o.source === brew.source);

  const onFinish = () => finish(elapsed);
  const total = brewLength(method);
  const done = elapsed >= total;
  const index = done ? method.steps.length : Math.max(0, method.steps.findIndex((s) => elapsed < s.end));
  const step = method.steps[index];
  const next = method.steps[index + 1];

  // Each new step settles in, so the change catches the eye from across the counter.
  const reduce = useReducedMotion();
  const [stepIn] = useState(() => new Animated.Value(1));
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    stepIn.setValue(0);
    Animated.timing(stepIn, {
      toValue: 1,
      duration: 200,
      easing: motion.easeOut,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [index, stepIn]);

  // 280 on most phones; smaller on narrow or short screens so the sheet never covers the step.
  const dial = Math.round(Math.max(200, Math.min(280, width - 2 * layout.gutter, height * 0.34)));

  const label =
    phase === 'ready'
      ? `First: ${step!.kind}`
      : step
        ? `${step.kind}, ${formatClock(Math.ceil(step.end - elapsed))} left`
        : 'Done';

  return (
    <Surface tone="green" style={{ flex: 1 }}>
      <StatusBar style="light" />
      <CheckerField id="m-timer-bg" running={phase === 'running'} />

      <View style={{ flex: 1, paddingTop: insets.top, paddingHorizontal: layout.gutter }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 1 }}>
          <IconButton icon="close" label="Close timer" onPress={onClose} glass />
          <View
            style={{
              flexShrink: 1,
              marginHorizontal: 8,
              height: 34,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingLeft: 10,
              paddingRight: 14,
              borderRadius: radii.full,
              backgroundColor: tones.green.overlay,
            }}>
            <Icon name={method.kind} size={20} />
            <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
              {method.name} · {bag ? bag.short : 'no bag'}
            </Text>
          </View>
          {/* Balances the close button so the pill stays centred. */}
          <View style={{ width: 44 }} />
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingBottom: 16 }}>
          <TimerDial elapsed={elapsed} total={total} size={dial} />
          <Text variant="label" color="accent" tabular style={{ marginTop: 22, textAlign: 'center' }}>
            {label}
          </Text>
          <Animated.View
            style={{
              alignItems: 'center',
              gap: 4,
              opacity: stepIn,
              transform: reduce ? [] : [{ translateY: stepIn.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
            }}>
            <Text variant="display" role="heading" aria-live="polite" style={{ textAlign: 'center' }}>
              {step ? step.action : 'Time to serve'}
            </Text>
            <Text variant="body" color="muted" style={{ textAlign: 'center', maxWidth: 300 }}>
              {step ? step.hint : 'Finish the brew to log how it went.'}
            </Text>
          </Animated.View>
        </View>
      </View>

      <Surface
        tone="cream"
        style={{
          marginHorizontal: 8,
          marginBottom: Math.max(insets.bottom, 8),
          padding: layout.cardPadding,
          gap: 14,
          borderRadius: radii.sheet,
        }}>
        <View style={{ height: TOP_H }}>
          {/* Before the start: which bag and recipe, each a tap from changing. */}
          <Animated.View
            pointerEvents={isStarted ? 'none' : 'auto'}
            aria-hidden={isStarted}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, gap: space[1], opacity: Animated.subtract(1, running) }}>
            <BrewRow
              label="Bag"
              value={bag ? bag.short : 'No bag'}
              detail={bag ? `${grams(bag.left)} left · ${daysOffRoast(bag)} days off roast` : 'You can pick it after the brew'}
              tone={bag?.tone}
              onPress={() => setPicking('bag')}
            />
            <BrewRow
              label="Recipe"
              value={picked?.title ?? 'Your usual'}
              detail={recipeLine(method, brew.recipe)}
              onPress={() => setPicking('recipe')}
            />
          </Animated.View>
          {/* Once it runs: what's next, and the recipe it's following. */}
          <Animated.View
            pointerEvents="none"
            aria-hidden={!isStarted}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', gap: space[1], paddingHorizontal: 4, opacity: running }}>
            <Text variant="meta" tabular>
              {next ? `Up next at ${formatClock(next.start)}` : 'Up next'}
            </Text>
            <Text variant="bodyLarge" color="strong" numberOfLines={1}>
              {next ? next.action : done ? 'Taste it' : 'Serve'}
            </Text>
            <Text variant="caption" tabular numberOfLines={1} style={{ marginTop: space[2] }}>
              {bag ? `${bag.short} · ` : ''}
              {recipeLine(method, brew.recipe)}
            </Text>
          </Animated.View>
        </View>
        {phase === 'ready' ? (
          <Button variant="primary" size="lg" icon="play" onPress={timer.start} style={{ alignSelf: 'stretch' }}>
            Start timer
          </Button>
        ) : (
          <View style={{ flexDirection: 'row', gap: layout.gap }}>
            <IconButton
              icon={phase === 'running' ? 'pause' : 'play'}
              label={phase === 'running' ? 'Pause timer' : 'Resume timer'}
              size="lg"
              onPress={phase === 'running' ? timer.pause : timer.resume}
            />
            <Button variant="primary" size="lg" icon="check" onPress={onFinish} style={{ flex: 1 }}>
              Finish brew
            </Button>
          </View>
        )}
      </Surface>

      <ChoiceSheet
        open={picking === 'bag'}
        title="Which bag?"
        options={[
          ...sortBags(openBags).map((b) => ({
            key: b.id,
            title: b.short,
            detail: `${b.roaster} · ${grams(b.left)} left · ${daysOffRoast(b)} days`,
            tone: b.tone,
            selected: b.id === brew.bagId,
          })),
          { key: '', title: 'No bag', detail: 'Pick it after the brew', selected: !brew.bagId },
        ]}
        onPick={(k) => {
          chooseBag(method, k || undefined);
          setPicking(null);
        }}
        onClose={() => setPicking(null)}
      />
      <ChoiceSheet
        open={picking === 'recipe'}
        title="Start from"
        options={options.map((o) => ({
          key: o.source,
          title: `${o.title} · grind ${o.recipe.grind}`,
          detail: o.why,
          selected: o.source === brew.source,
        }))}
        onPick={(k) => {
          const o = options.find((x) => x.source === k);
          if (o) chooseRecipe(o);
          setPicking(null);
        }}
        onClose={() => setPicking(null)}
      />
    </Surface>
  );
}

/** One fact of the brew about to start, tappable to change it. */
function BrewRow({
  label,
  value,
  detail,
  tone,
  onPress,
}: {
  label: string;
  value: string;
  detail: string;
  tone?: BoldTone;
  onPress: () => void;
}) {
  return (
    <PressableScale
      role="button"
      aria-label={`${label}: ${value}. Change`}
      onPress={onPress}
      style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[1] }}>
      <Surface tone={tone ?? 'soft'} style={{ width: 28, height: 28, borderRadius: radii.full }} />
      <View style={{ flex: 1 }}>
        <Text variant="meta">{label}</Text>
        <Text variant="bodyLarge" color="strong" numberOfLines={1}>
          {value}
        </Text>
        <Text variant="caption" tabular numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <Icon name="chevron" size={20} />
    </PressableScale>
  );
}

function UnknownMethod({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Surface tone="cream" style={{ flex: 1, paddingTop: insets.top + 56, paddingHorizontal: layout.gutter, gap: 16 }}>
      <Text variant="title" role="heading">
        That brew method isn’t set up.
      </Text>
      <Button onPress={onClose} style={{ alignSelf: 'flex-start' }}>
        Back to Home
      </Button>
    </Surface>
  );
}
