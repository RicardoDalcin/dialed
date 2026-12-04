// PROTO:shot — the espresso timer: a stopwatch with a target window, and tap to stop records the shot. Delete with src/proto.
// Axis: how the target window is shown while the shot runs. Ring (a band on the dial) · Track (a line you watch fill) · Verdict (no picture, only words).
import {
  Button,
  CheckerField,
  Icon,
  IconButton,
  Surface,
  Tag,
  Text,
  color,
  formatClock,
  layout,
  radii,
  space,
  tones,
} from '@dialed/native-ui';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { grams } from '@/data/format';
import { bagById, methodById, type Method } from '@/data/sample';
import { useBrewTimer } from '@/hooks/use-brew-timer';
import { home } from '@/navigation';

import { beginBrew, chooseRecipe, getCurrent, useLoop } from '../brew-loop/store';
import { Picker, useVariant } from '../picker';
import { Stepper } from '../recipe/shared';

const names = ['Ring', 'Track', 'Verdict'] as const;

/** The target window, in seconds from pressing the button. The dial and track run to 40. */
const LOW = 25;
const HIGH = 32;
const SCALE = 40;

type Zone = 'early' | 'in' | 'late';
const zoneOf = (t: number): Zone => (t < LOW ? 'early' : t <= HIGH ? 'in' : 'late');

export default function ShotProto() {
  const { method: id } = useLocalSearchParams<{ method: string }>();
  const method = methodById(id ?? '')!;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const v = useVariant('shot');
  useLoop();
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const [started] = useState(() => beginBrew(method));
  const timer = useBrewTimer();
  const [stopped, setStopped] = useState<number | null>(null);
  const [yieldG, setYieldG] = useState(method.water);
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));

  const current = getCurrent() ?? started;
  const bag = current.bagId ? bagById(current.bagId) : undefined;
  const t = stopped ?? timer.elapsed;
  const running = timer.phase === 'running' && stopped === null;

  const stop = () => {
    timer.pause();
    setStopped(timer.elapsed);
  };
  const again = () => {
    setStopped(null);
    timer.start();
  };
  const taste = () => {
    chooseRecipe({ source: current.source, recipe: { ...current.recipe, water: yieldG }, title: '', why: '' });
    router.replace({ pathname: '/taste/[method]', params: { method: method.id, time: String(Math.round(stopped ?? 0)) } });
  };

  return (
    <Surface tone="green" style={{ flex: 1 }}>
      <StatusBar style="light" />
      <CheckerField id="m-timer-bg" running={running} />
      <View style={{ flex: 1, paddingTop: insets.top, paddingHorizontal: layout.gutter }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="close" label="Close timer" onPress={close} />
          <View
            style={{
              flexShrink: 1,
              height: 34,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingLeft: 10,
              paddingRight: 14,
              borderRadius: radii.full,
              backgroundColor: tones.green.overlay,
            }}>
            <Icon name="espresso" size={20} />
            <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
              {method.name} · {bag ? bag.short : 'no bag'}
            </Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[1] }}>
          {v === 0 ? <Ring t={t} /> : v === 1 ? <Track t={t} /> : <Words t={t} started={timer.phase !== 'ready'} stopped={stopped !== null} />}
          {v !== 2 ? (
            <Text variant="label" color="accent" tabular style={{ marginTop: space[5], textAlign: 'center' }} aria-live="polite">
              {timer.phase === 'ready' ? `Aim for ${LOW}–${HIGH} seconds` : stopped !== null ? zoneWords[zoneOf(t)] : liveWords(t)}
            </Text>
          ) : null}
        </View>
      </View>

      <Surface tone="cream" style={{ marginHorizontal: space[2], marginBottom: Math.max(insets.bottom, space[2]), padding: layout.cardPadding, gap: 14, borderRadius: radii.sheet }}>
        {stopped !== null ? (
          <Result method={method} t={stopped} yieldG={yieldG} setYieldG={setYieldG} dose={current.recipe.dose} advice={v === 2} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 }}>
            <Text variant="meta" tabular>
              {grams(current.recipe.dose)} in · grind {current.recipe.grind}
            </Text>
            <Text variant="bodyLarge" color="strong" tabular>
              Pull to {grams(method.water)}
            </Text>
          </View>
        )}
        {timer.phase === 'ready' ? (
          <Button variant="primary" size="lg" icon="play" onPress={timer.start} style={{ alignSelf: 'stretch' }}>
            Start shot
          </Button>
        ) : stopped === null ? (
          <Button variant="primary" size="lg" icon="check" onPress={stop} style={{ alignSelf: 'stretch' }}>
            Stop shot
          </Button>
        ) : (
          <View style={{ flexDirection: 'row', gap: layout.gap }}>
            <Button size="lg" onPress={again}>
              Pull again
            </Button>
            <Button variant="primary" size="lg" icon="arrow" onPress={taste} style={{ flex: 1 }}>
              Taste it
            </Button>
          </View>
        )}
      </Surface>
      <Picker id="shot" names={names} top={insets.top + 60} />
    </Surface>
  );
}

const zoneWords: Record<Zone, string> = { early: 'Ran fast', in: 'In the window', late: 'Ran slow' };

function liveWords(t: number) {
  if (t < LOW) return `Window opens in ${Math.ceil(LOW - t)} s`;
  if (t <= HIGH) return `In the window · ${Math.ceil(HIGH - t)} s left`;
  return 'Past the window';
}

// --- 1. Ring ----------------------------------------------------------------

const D = 280;
const STROKE = 6;

/** The dial runs to 40 seconds; the window sits on it as a soft orange band. */
function Ring({ t }: { t: number }) {
  const { width, height } = useWindowDimensions();
  const size = Math.round(Math.max(200, Math.min(D, width - 2 * layout.gutter, height * 0.34)));
  const r = D / 2 - STROKE - 4;
  const c = 2 * Math.PI * r;
  const arc = (from: number, to: number) => ({ strokeDasharray: `${(c * (to - from)) / SCALE} ${c}`, strokeDashoffset: (-c * from) / SCALE });
  const p = Math.min(SCALE, t);
  return (
    <View role="timer" aria-label={`${formatClock(t)}, window ${LOW} to ${HIGH} seconds`} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: D, height: D, alignItems: 'center', justifyContent: 'center', transform: [{ scale: size / D }] }}>
        <Svg aria-hidden width={D} height={D} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={D / 2} cy={D / 2} r={r} stroke={tones.green.overlay} strokeWidth={STROKE} fill="none" />
          <Circle cx={D / 2} cy={D / 2} r={r} stroke={color.accentSoft} strokeWidth={STROKE + 10} fill="none" opacity={0.45} {...arc(LOW, HIGH)} />
          {p > 0 ? <Circle cx={D / 2} cy={D / 2} r={r} stroke={color.accent} strokeWidth={STROKE} strokeLinecap="round" fill="none" {...arc(0, p)} /> : null}
        </Svg>
        <Surface tone="green" style={{ width: D - 48, height: D - 48, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="clock" aria-hidden>
            {Math.floor(t)}
          </Text>
          <Text variant="meta" tabular style={{ marginTop: space[1] }} aria-hidden>
            seconds
          </Text>
        </Surface>
      </View>
    </View>
  );
}

// --- 2. Track ---------------------------------------------------------------

/** A big number over a straight line from 0 to 40 s; the window is a band you watch the marker cross. */
function Track({ t }: { t: number }) {
  const { width } = useWindowDimensions();
  const w = Math.min(width - 2 * layout.gutter, 360);
  const x = (s: number) => (Math.min(SCALE, s) / SCALE) * w;
  return (
    <View role="timer" aria-label={`${formatClock(t)}, window ${LOW} to ${HIGH} seconds`} style={{ width: w, alignItems: 'center', gap: space[6] }}>
      <Surface tone="green" style={{ paddingHorizontal: space[5], borderRadius: radii.lg }}>
        <Text variant="clock" aria-hidden>
          {t.toFixed(1)}
        </Text>
      </Surface>
      <View style={{ width: w, height: 40, justifyContent: 'center' }} aria-hidden>
        <View style={{ position: 'absolute', left: 0, right: 0, height: 6, borderRadius: radii.full, backgroundColor: tones.green.overlay }} />
        <View style={{ position: 'absolute', left: x(LOW), width: x(HIGH) - x(LOW), height: 24, borderRadius: radii.sm, backgroundColor: color.accentSoft, opacity: 0.5 }} />
        <View style={{ position: 'absolute', left: 0, height: 6, width: w, borderRadius: radii.full, backgroundColor: color.accent, transform: [{ translateX: x(t) - w }] }} />
        <View style={{ position: 'absolute', left: x(t) - 2, width: 4, height: 32, borderRadius: radii.full, backgroundColor: tones.green.text }} />
      </View>
      <View style={{ width: w, height: 18 }} aria-hidden>
        {[0, LOW, HIGH, SCALE].map((s) => (
          <Text key={s} variant="caption" tabular style={{ position: 'absolute', left: Math.max(0, Math.min(w - 24, x(s) - 8)) }}>
            {s}
          </Text>
        ))}
      </View>
    </View>
  );
}

// --- 3. Verdict -------------------------------------------------------------

/** No dial at all: the seconds, and a sentence that changes as the window opens and closes. */
function Words({ t, started, stopped }: { t: number; started: boolean; stopped: boolean }) {
  const z = zoneOf(t);
  const line = !started ? `Start when you press the button on the machine.` : stopped ? zoneWords[z] + '.' : z === 'early' ? 'Not yet.' : z === 'in' ? 'Now’s good.' : 'Stop it.';
  return (
    <View style={{ alignItems: 'center', gap: space[2] }}>
      <Text variant="label" color="accent" tabular aria-hidden>
        {LOW}–{HIGH} seconds
      </Text>
      <Text variant="clock" role="timer" aria-label={`${Math.floor(t)} seconds`}>
        {Math.floor(t)} s
      </Text>
      <Text variant="bodyLarge" color="strong" aria-live="polite" style={{ textAlign: 'center' }}>
        {line}
      </Text>
    </View>
  );
}

// --- after the shot ---------------------------------------------------------

function Result({
  method,
  t,
  yieldG,
  setYieldG,
  dose,
  advice,
}: {
  method: Method;
  t: number;
  yieldG: number;
  setYieldG: (g: number) => void;
  dose: number;
  advice: boolean;
}) {
  const z = zoneOf(t);
  const ratio = (yieldG / dose).toFixed(1);
  const tip = z === 'early' ? 'Grind a step finer next time.' : z === 'late' ? 'Grind a step coarser next time.' : 'Keep the grind where it is.';
  return (
    <View style={{ gap: space[1] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[1] }}>
        <Text variant="bodyLarge" color="strong" tabular style={{ flex: 1 }}>
          {t.toFixed(1)} s shot
        </Text>
        <Tag tone={z === 'in' ? 'positive' : 'attention'}>{zoneWords[z]}</Tag>
      </View>
      {advice ? (
        <Text variant="body" style={{ paddingHorizontal: space[1] }}>
          {tip}
        </Text>
      ) : null}
      <View style={{ paddingHorizontal: space[1] }}>
        <Stepper label="Yield" detail={`1:${ratio} from ${grams(dose)}`} value={yieldG} onChange={setYieldG} min={10} max={method.water * 3} format={grams} />
      </View>
    </View>
  );
}
