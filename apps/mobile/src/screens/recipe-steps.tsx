// The recipe's numbers and its steps. Each step is a row you open, time, reorder or drop. The water is set on its
// own: pours that go past it raise it, and pours that fall short of it get a warning with two one-tap fixes.
'use no memo'; // Reads gear and recipes straight from the in-memory stores, which re-render it through their version hooks.
import { Button, Card, Chip, Icon, PressableScale, Surface, Text, color, radii, space, tones } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import { grinderOf } from '@/data/gear';

import {
  Divider,
  scaleWater,
  ExtraToggles,
  Stepper,
  TypeFields,
  capsOf,
  clock,
  newKey,
  ratioText,
  verbLabel,
  verbs,
  waterLabel,
  type Draft,
  type EditorProps,
  type EditStep,
  type Verb,
} from './recipe-fields';

const nb = ' ';

export function RecipeSteps({ m, d, setD }: EditorProps) {
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const [open, setOpen] = useState<number | null>(null);
  const g = grinderOf(m);
  const caps = capsOf(m, d);
  const total = d.steps.reduce((t, s) => t + s.seconds, 0);

  // The water is set on its own. Pours that go past it raise it, and say so;
  // pours that fall short leave it, with a warning and a one-tap fix.
  const [raised, setRaised] = useState<number | null>(null);
  const topPour = (steps: EditStep[]) => Math.max(0, ...steps.filter((s) => s.verb === 'pour' && s.target).map((s) => s.target!));
  const setSteps = (steps: EditStep[]) => {
    const top = topPour(steps);
    if (top > d.water) {
      setRaised(d.water);
      setD((x) => ({ ...x, steps, water: top }));
    } else setD((x) => ({ ...x, steps }));
  };
  const top = topPour(d.steps);
  const hasPours = d.steps.some((s) => s.verb === 'pour' && s.target);
  const short = caps.has('steps') && hasPours && top < d.water;
  const lastPour = [...d.steps].reverse().find((s) => s.verb === 'pour' && s.target);
  const patch = (key: number, p: Partial<EditStep>) => setSteps(d.steps.map((s) => (s.key === key ? { ...s, ...p } : s)));
  const move = (i: number, by: number) => {
    const next = [...d.steps];
    const [s] = next.splice(i, 1);
    next.splice(i + by, 0, s!);
    setSteps(next);
  };
  const add = (verb: Verb) => {
    const lastTarget = [...d.steps].reverse().find((s) => s.target)?.target ?? 0;
    const s: EditStep = {
      key: newKey(),
      name: verbLabel[verb],
      verb,
      target: verb === 'pour' ? lastTarget + 50 : undefined,
      seconds: verb === 'pour' ? 30 : verb === 'wait' ? 30 : 10,
      hint: '',
    };
    setSteps([...d.steps, s]);
    setOpen(s.key);
  };

  return (
    <>
      <Card style={{ paddingVertical: space[1.5] }}>
        <Stepper label="Dose" value={d.dose} step={0.5} min={5} max={60} onChange={(dose) => set({ dose })} format={(v) => `${v}${nb}g`} unit="g" />
        <Divider />
        <Stepper
          label={waterLabel(m)}
          value={d.water}
          step={m.kind === 'espresso' ? 1 : 10}
          min={10}
          max={2000}
          onChange={(v) => {
            setRaised(null);
            // Changing the water moves the pours with it, so they keep their share.
            setD((x) => scaleWater(x, v));
          }}
          format={(v) => `${v}${nb}g`}
          unit="g"
          detail={hasPours ? 'The pours follow it' : undefined}
        />
        <Divider />
        <Stepper
          label="Grind"
          value={d.grind}
          min={g?.min ?? 0}
          max={g?.max ?? 50}
          onChange={(grind) => set({ grind })}
          detail={g ? `${g.name}, ${g.unit}` : undefined}
        />
        <Divider />
        <View style={{ flexDirection: 'row', paddingVertical: space[3], gap: space[3] }}>
          <Total label="Ratio" value={ratioText(d)} />
          <Total label="Time" value={caps.has('steps') ? clock(total) : '–'} />
        </View>
      </Card>

      {caps.has('steps') ? (
        <View style={{ gap: space[2.5] }}>
          <Text variant="label" role="heading">
            Steps
          </Text>
          <Timeline steps={d.steps} total={total} tone={m.tone} />
          {short && lastPour ? (
            <Card tone="soft" style={{ gap: space[2] }}>
              <Text variant="body" color="strong" tabular>
                {`The pours reach ${top}${nb}g of ${d.water}${nb}g.`}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                <Button size="sm" onPress={() => setD((x) => ({ ...x, steps: x.steps.map((y) => (y.key === lastPour.key ? { ...y, target: x.water } : y)) }))}>
                  {`${lastPour.name} to ${d.water}${nb}g`}
                </Button>
                <Button size="sm" variant="plain" onPress={() => set({ water: top })}>
                  {`Water to ${top}${nb}g`}
                </Button>
              </View>
            </Card>
          ) : raised !== null ? (
            <Text variant="meta" color="accent" tabular aria-live="polite">
              {`The pours went past ${raised}${nb}g, so the water is now ${d.water}${nb}g.`}
            </Text>
          ) : null}
          <Card style={{ paddingVertical: space[1] }}>
            {d.steps.length === 0 ? (
              <Text variant="body" color="muted" style={{ paddingVertical: space[3] }}>
                No steps yet. Add the first one below.
              </Text>
            ) : null}
            {d.steps.map((s, i) => {
              const at = d.steps.slice(0, i).reduce((t, x) => t + x.seconds, 0);
              const isOpen = open === s.key;
              return (
                <View key={s.key} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: color.divider }}>
                  <PressableScale
                    role="button"
                    aria-expanded={isOpen}
                    onPress={() => setOpen(isOpen ? null : s.key)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3] }}>
                    <Text variant="caption" tabular style={{ width: 36 }}>
                      {clock(at)}
                    </Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="body" color="strong" numberOfLines={1}>
                        {s.name}
                      </Text>
                      <Text variant="caption" tabular numberOfLines={1}>
                        {s.verb === 'pour' && s.target ? `Pour to ${s.target}${nb}g · ` : ''}
                        {clock(s.seconds)}
                      </Text>
                    </View>
                    <View style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}>
                      <Icon name="chevron" size={20} color={tones.soft.textMuted} />
                    </View>
                  </PressableScale>
                  {isOpen ? (
                    <View style={{ paddingBottom: space[3], gap: space[2] }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                        {verbs.map((v) => (
                          <Chip
                            key={v}
                            selected={s.verb === v}
                            onPress={() =>
                              patch(s.key, {
                                verb: v,
                                name: s.verb === v ? s.name : verbLabel[v],
                                target: v === 'pour' ? (s.target ?? d.water) : undefined,
                              })
                            }>
                            {verbLabel[v]}
                          </Chip>
                        ))}
                      </View>
                      {s.verb === 'pour' ? (
                        <Stepper
                          label="Pour to"
                          value={s.target ?? 0}
                          step={5}
                          min={5}
                          max={1000}
                          onChange={(target) => patch(s.key, { target })}
                          format={(v) => `${v}${nb}g`}
                          detail="On the scale"
                        />
                      ) : null}
                      <Stepper label="Takes" value={s.seconds} step={5} min={5} max={900} onChange={(seconds) => patch(s.key, { seconds })} format={clock} />
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                        <Button size="sm" disabled={i === 0} onPress={() => move(i, -1)}>
                          Move up
                        </Button>
                        <Button size="sm" disabled={i === d.steps.length - 1} onPress={() => move(i, 1)}>
                          Move down
                        </Button>
                        <Button
                          size="sm"
                          variant="plain"
                          onPress={() => {
                            setSteps(d.steps.filter((x) => x.key !== s.key));
                            setOpen(null);
                          }}>
                          Remove step
                        </Button>
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </Card>
          <View style={{ gap: space[2] }}>
            <Text variant="meta">Add a step</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {verbs.map((v) => (
                <Chip key={v} icon="plus" onPress={() => add(v)}>
                  {verbLabel[v]}
                </Chip>
              ))}
            </View>
          </View>
        </View>
      ) : null}

      {caps.has('filter') || caps.has('steep') || caps.has('shot') ? (
        <Card style={{ paddingVertical: space[1.5] }}>
          <TypeFields m={m} d={d} set={set} />
        </Card>
      ) : null}
      <ExtraToggles m={m} d={d} set={set} />
    </>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text variant="caption">{label}</Text>
      <Text variant="bodyLarge" color="strong" tabular numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

/** The brew as one bar: pours in the brewer's colour, everything else quiet. */
function Timeline({ steps, total, tone }: { steps: EditStep[]; total: number; tone: EditorProps['m']['tone'] }) {
  if (!total) return null;
  return (
    <View style={{ flexDirection: 'row', height: 12, gap: 2, borderRadius: radii.full, overflow: 'hidden' }} aria-hidden>
      {steps.map((s) =>
        s.verb === 'pour' ? (
          <Surface key={s.key} tone={tone} style={{ flex: s.seconds }} />
        ) : (
          <View key={s.key} style={{ flex: s.seconds, backgroundColor: color.surfaceStrong }} />
        ),
      )}
    </View>
  );
}
