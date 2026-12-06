// PROTO:recipe — Steppers: the recipe as numbers you nudge, dose, water and ratio linked. Steps follow along. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Card, Text, space } from '@dialed/native-ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { grinderOf } from '@/data/gear';

import type { VersionProps } from './index';
import { Divider, ExtraToggles, Stepper, TypeFields, capsOf, clock, ratioOf, ratioText, scaleWater, setDose, setRatio, waterLabel, type Draft } from './shared';

const nb = ' ';

export function Steppers({ m, d, setD }: VersionProps) {
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const g = grinderOf(m);
  const caps = capsOf(m, d);
  const ratio = Math.round(ratioOf(d) * 2) / 2;

  return (
    <>
      <View style={{ gap: space[2] }}>
        <Text variant="label" role="heading">
          Recipe
        </Text>
        <Card style={{ paddingVertical: space[1.5] }}>
          <Stepper label="Dose" value={d.dose} step={0.5} min={5} max={60} onChange={(v) => setD((x) => setDose(x, v))} format={(v) => `${v}${nb}g`} />
          <Divider />
          <Stepper
            label={waterLabel(m)}
            value={d.water}
            step={m.kind === 'espresso' ? 1 : 5}
            min={10}
            max={1000}
            onChange={(v) => setD((x) => scaleWater(x, v))}
            format={(v) => `${v}${nb}g`}
          />
          <Divider />
          <Stepper
            label="Ratio"
            value={ratio}
            step={0.5}
            min={1}
            max={20}
            onChange={(v) => setD((x) => setRatio(x, v))}
            format={() => ratioText(d)}
            detail="Linked"
          />
        </Card>
      </View>

      <View style={{ gap: space[2] }}>
        <Text variant="label" role="heading">
          Grind and water
        </Text>
        <Card style={{ paddingVertical: space[1.5] }}>
          <Stepper
            label="Grind"
            value={d.grind}
            min={g?.min ?? 0}
            max={g?.max ?? 50}
            onChange={(grind) => set({ grind })}
            detail={g ? `${g.name}, ${g.min}–${g.max} ${g.unit}` : undefined}
          />
          <Divider />
          <Stepper label="Temperature" value={d.temp} min={4} max={100} onChange={(temp) => set({ temp })} format={(v) => `${v}${nb}°C`} />
          {caps.has('filter') || caps.has('steep') || caps.has('shot') ? (
            <>
              <Divider />
              <TypeFields m={m} d={d} set={set} />
            </>
          ) : null}
        </Card>
      </View>

      {caps.has('steps') && d.steps.length ? (
        <View style={{ gap: space[2] }}>
          <Text variant="label" role="heading">
            Steps
          </Text>
          <Card style={{ gap: space[2] }}>
            {d.steps.reduce<{ at: number; rows: ReactNode[] }>(
              (acc, s) => {
                acc.rows.push(
                  <View key={s.key} style={{ flexDirection: 'row', gap: space[2.5] }}>
                    <Text variant="caption" tabular style={{ width: 36, paddingTop: 3 }}>
                      {clock(acc.at)}
                    </Text>
                    <Text variant="body" color="strong" style={{ flex: 1 }}>
                      {s.name}
                      {s.target ? (
                        <Text variant="body" tabular>
                          {`, to ${s.target}${nb}g`}
                        </Text>
                      ) : null}
                    </Text>
                  </View>,
                );
                acc.at += s.seconds;
                return acc;
              },
              { at: 0, rows: [] },
            ).rows}
            <Text variant="meta">Pours follow the water as you change it.</Text>
          </Card>
        </View>
      ) : null}

      <ExtraToggles m={m} d={d} set={set} />
    </>
  );
}
