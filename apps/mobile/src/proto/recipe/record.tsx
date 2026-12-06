// PROTO:recipe — Record it: brew once with a stopwatch and tap what you do as you do it. The taps become the steps.
// An espresso records its shot time instead. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Button, Card, Chip, Text, layout, space } from '@dialed/native-ui';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { grinderOf, typeOf } from '@/data/gear';

import type { VersionProps } from './index';
import {
  Divider,
  ExtraToggles,
  Stepper,
  TypeFields,
  capsOf,
  clock,
  newKey,
  ratioText,
  scaleWater,
  setDose,
  verbLabel,
  verbs,
  waterLabel,
  type Draft,
  type EditStep,
  type Verb,
} from './shared';

const nb = ' ';
const pourNames = ['Bloom', 'First pour', 'Second pour', 'Third pour', 'Fourth pour', 'Fifth pour'];

type Mark = { verb: Verb; at: number };

const secondsSince = (t: number) => Math.round((Date.now() - t) / 1000);

export function Record({ m, d, setD }: VersionProps) {
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const g = grinderOf(m);
  const caps = capsOf(m, d);
  const shot = !caps.has('steps') && caps.has('shot');
  const [phase, setPhase] = useState<'ready' | 'running' | 'done'>('ready');
  const [marks, setMarks] = useState<Mark[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [shotTime, setShotTime] = useState<number>();
  const started = useRef(0);

  // Time comes from a timestamp, like the brew timer, so it stays right if the app is in the background.
  useEffect(() => {
    if (phase !== 'running') return;
    const t = setInterval(() => setElapsed((Date.now() - started.current) / 1000), 200);
    return () => clearInterval(t);
  }, [phase]);

  const now = () => secondsSince(started.current);
  const start = () => {
    started.current = Date.now();
    setElapsed(0);
    setMarks([]);
    setPhase('running');
  };
  const mark = (verb: Verb) => {
    Haptics.selectionAsync().catch(() => {});
    setMarks((x) => [...x, { verb, at: x.length ? now() : 0 }]);
  };
  const stop = () => {
    const end = Math.max(1, now());
    setPhase('done');
    setElapsed(end);
    if (shot) {
      setShotTime(end);
      set({ shotLo: Math.max(10, end - 2), shotHi: end + 2 });
      return;
    }
    setD((x) => ({ ...x, steps: toSteps(marks, end, x, typeOf(m) === 'pour-over') }));
  };

  return (
    <>
      <View style={{ gap: space[2] }}>
        <Text variant="label" role="heading">
          Before you start
        </Text>
        <Card style={{ paddingVertical: space[1.5] }}>
          <Stepper label="Dose" value={d.dose} step={0.5} min={5} max={60} onChange={(v) => setD((x) => setDose(x, v))} format={(v) => `${v}${nb}g`} />
          <Divider />
          <Stepper
            label={waterLabel(m)}
            value={d.water}
            step={shot ? 1 : 5}
            min={10}
            max={1000}
            onChange={(v) => setD((x) => scaleWater(x, v))}
            format={(v) => `${v}${nb}g`}
            detail={ratioText(d)}
          />
          <Divider />
          <Stepper label="Grind" value={d.grind} min={g?.min ?? 0} max={g?.max ?? 50} onChange={(grind) => set({ grind })} detail={g?.name} />
        </Card>
      </View>

      <Card style={{ alignItems: 'center', gap: space[3], paddingVertical: space[6] }}>
        <Text variant="clock" aria-hidden>
          {clock(Math.floor(elapsed))}
        </Text>
        <Text variant="body" color="muted" aria-live="polite" style={{ textAlign: 'center' }}>
          {phase === 'ready'
            ? shot
              ? 'Start as you start the pump, stop when you stop the shot.'
              : 'Brew it once. Tap what you do, as you do it.'
            : phase === 'running'
              ? shot
                ? 'Pulling…'
                : marks.length
                  ? `${verbLabel[marks.at(-1)!.verb]} since ${clock(marks.at(-1)!.at)}`
                  : 'Tap your first move to begin.'
              : shot
                ? `The shot ran ${shotTime}${nb}s. The target is now ${d.shotLo}–${d.shotHi}${nb}s.`
                : `${d.steps.length} steps over ${clock(Math.floor(elapsed))}. Check the pours below.`}
        </Text>

        {phase === 'running' && !shot ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2] }}>
            {verbs.map((v) => (
              <Chip key={v} onPress={() => mark(v)}>
                {verbLabel[v]}
              </Chip>
            ))}
          </View>
        ) : null}

        {phase === 'running' ? (
          <Button icon="check" size="lg" onPress={stop} style={{ alignSelf: 'stretch' }}>
            {shot ? 'Stop shot' : 'Done brewing'}
          </Button>
        ) : (
          <Button icon="play" size="lg" onPress={start} style={{ alignSelf: 'stretch' }}>
            {phase === 'done' ? 'Record again' : shot ? 'Start shot' : 'Start recording'}
          </Button>
        )}
      </Card>

      {phase === 'running' && marks.length ? <Marks marks={marks} /> : null}

      {phase !== 'running' && !shot && caps.has('steps') && d.steps.length ? (
        <View style={{ gap: space[2] }}>
          <Text variant="label" role="heading">
            {phase === 'done' ? 'What you recorded' : 'Steps now'}
          </Text>
          <Card style={{ paddingVertical: space[1.5] }}>
            {d.steps.map((s, i) => {
              const at = d.steps.slice(0, i).reduce((t, x) => t + x.seconds, 0);
              const detail = `${clock(at)} for ${clock(s.seconds)}`;
              return (
                <View key={s.key}>
                  {i ? <Divider /> : null}
                  {s.verb === 'pour' && phase === 'done' ? (
                    <Stepper
                      label={s.name}
                      value={s.target ?? 0}
                      step={5}
                      min={5}
                      max={1000}
                      detail={detail}
                      format={(v) => `${v}${nb}g`}
                      onChange={(target) => setD((x) => ({ ...x, steps: x.steps.map((y) => (y.key === s.key ? { ...y, target } : y)) }))}
                    />
                  ) : (
                    <View style={{ paddingVertical: space[3], minHeight: layout.hit }}>
                      <Text variant="body" color="strong">
                        {s.name}
                        {s.target ? <Text variant="body" tabular>{`, to ${s.target}${nb}g`}</Text> : null}
                      </Text>
                      <Text variant="caption" tabular>
                        {detail}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </Card>
        </View>
      ) : null}

      {caps.has('filter') || caps.has('steep') || (caps.has('shot') && phase === 'done') ? (
        <Card style={{ paddingVertical: space[1.5] }}>
          <TypeFields m={m} d={d} set={set} />
        </Card>
      ) : null}
      <ExtraToggles m={m} d={d} set={set} />
    </>
  );
}

function Marks({ marks }: { marks: Mark[] }) {
  return (
    <Card style={{ gap: space[1.5] }}>
      {marks.map((k, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: space[2.5] }}>
          <Text variant="caption" tabular style={{ width: 36, paddingTop: 3 }}>
            {clock(k.at)}
          </Text>
          <Text variant="body" color="strong">
            {verbLabel[k.verb]}
          </Text>
        </View>
      ))}
    </Card>
  );
}

/** Taps to steps. Pours share the water out: the bloom takes three times the dose, the rest split evenly. */
function toSteps(marks: Mark[], end: number, d: Draft, pourOver: boolean): EditStep[] {
  if (!marks.length) return d.steps;
  const pours = marks.filter((k) => k.verb === 'pour').length;
  const bloom = pours > 1 ? Math.min(d.water, Math.round(d.dose * 3)) : 0;
  let poured = 0;
  let n = 0;
  return marks.map((k, i) => {
    const seconds = Math.max(1, (marks[i + 1]?.at ?? end) - k.at);
    if (k.verb === 'pour') {
      const target = n === 0 && bloom ? bloom : Math.round(bloom + ((d.water - bloom) * (n + (bloom ? 0 : 1))) / (pours - (bloom ? 1 : 0)));
      poured = Math.max(poured, target);
      const name = pours === 1 ? 'Pour' : (pourNames[n] ?? `Pour ${n + 1}`);
      n++;
      return { key: newKey(), name, verb: k.verb, target: poured, seconds, hint: '' };
    }
    const last = i === marks.length - 1;
    const name = last && k.verb === 'wait' && pourOver ? 'Drawdown' : verbLabel[k.verb];
    return { key: newKey(), name, verb: k.verb, seconds, hint: '' };
  });
}
