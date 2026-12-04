// PROTO:brew-loop — Dial-in help: how a rating turns into the next brew. Delete with src/proto.
// Axis: how much evidence sits behind the advice. One change (none) · Compare (the last brew) · On the chart (every brew on this bag).
import { Button, Card, Text, color, fonts, space, tones, typeScale } from '@dialed/native-ui';
import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';

import type { Acidity, Body } from '@/data/advice';
import type { Bag, Brew, Method } from '@/data/sample';

import { useVariant } from '../picker';
import { brewsOn, makeUsual, planFor, score, setPlan, suggest, tasteWords, usualOf, type Change, type Recipe } from './store';

export const dialInNames = ['One change', 'Compare', 'On the chart'] as const;

type Props = {
  method: Method;
  bag?: Bag;
  recipe: Recipe;
  rating: number | null;
  acidity: Acidity;
  body: Body;
};

export function DialIn(props: Props) {
  const v = useVariant('brew-dial-in');
  const change = suggest(props.method, props.recipe, props.acidity, props.body);
  return v === 0 ? <OneChange {...props} change={change} /> : v === 1 ? <Compare {...props} change={change} /> : <OnChart {...props} change={change} />;
}

/** The action under every version: plan the change, or make a good brew the usual. */
function Act({ method, bag, recipe, rating, acidity, body, change, label }: Props & { change: Change; label?: string }) {
  const planned = planFor(bag?.id, method.id);
  const [undoUsual, setUndoUsual] = useState<(() => void) | null>(null);
  const isUsual = (['dose', 'water', 'grind'] as const).every((k) => usualOf(method)[k] === recipe[k]);

  if (change.what === 'keep') {
    if (undoUsual) {
      return (
        <Done
          text={`Your ${method.name} usual is now grind ${recipe.grind}.`}
          onUndo={() => {
            undoUsual();
            setUndoUsual(null);
          }}
        />
      );
    }
    if (isUsual || (rating ?? 0) < 4) return null;
    return (
      <Button icon="check" onPress={() => setUndoUsual(() => makeUsual(method, recipe))} style={{ alignSelf: 'flex-start' }}>
        Make it your usual
      </Button>
    );
  }

  if (planned) {
    return (
      <Done
        text={`Set for your next ${bag ? bag.short : method.name}.`}
        onUndo={() => setPlan(bag?.id, method.id, undefined)}
      />
    );
  }
  return (
    <Button
      icon="check"
      onPress={() => setPlan(bag?.id, method.id, { ...change.next, why: `${change.short}, after a ${tasteWords(acidity, body)} cup` })}
      style={{ alignSelf: 'flex-start' }}>
      {label ?? 'Use next time'}
    </Button>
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

// --- 1. One change -----------------------------------------------------------

/** Just the move: one number changes, and it's waiting at the next brew. */
function OneChange(props: Props & { change: Change }) {
  const { change } = props;
  return (
    <Card style={{ marginTop: 28, gap: 12 }}>
      <Text variant="label" color="accent">
        {change.what === 'keep' ? 'Keep it' : 'Next time'}
      </Text>
      <Text variant="bodyLarge" color="strong" tabular>
        {change.short}
      </Text>
      <Text variant="body">{change.sentence}</Text>
      <Act {...props} />
    </Card>
  );
}

// --- 2. Compare --------------------------------------------------------------

/** This brew beside the last one on the same bag; what moved is marked. */
function Compare(props: Props & { change: Change }) {
  const { method, bag, recipe, rating, acidity, body, change } = props;
  const last = brewsOn(bag, method).at(-1);
  const rows: { label: string; now: string; then?: string }[] = [
    { label: 'Grind', now: String(recipe.grind), then: last ? String(last.grind) : undefined },
    { label: 'Rating', now: rating ? `★ ${score(rating)}` : '–', then: last ? `★ ${score(last.rating)}` : undefined },
    { label: 'Taste', now: tasteWords(acidity, body), then: last?.taste },
  ];

  return (
    <Card style={{ marginTop: 28, gap: 12 }}>
      <Text variant="label" color="accent">
        {last && bag ? `Against your last ${bag.short}` : 'Nothing to compare yet'}
      </Text>
      {last ? (
        <View role="table" style={{ gap: space[2] }}>
          <View role="row" style={{ flexDirection: 'row', gap: 12 }}>
            <Text variant="caption" style={{ width: 64 }}> </Text>
            <Text variant="caption" style={{ flex: 1 }}>
              This brew
            </Text>
            <Text variant="caption" style={{ flex: 1 }}>
              No. {last.n}
            </Text>
          </View>
          {rows.map((r) => {
            const moved = r.then !== undefined && r.then !== r.now;
            return (
              <View key={r.label} role="row" style={{ flexDirection: 'row', gap: 12, alignItems: 'baseline' }}>
                <Text variant="meta" style={{ width: 64 }}>
                  {r.label}
                </Text>
                <Text variant="body" color={moved ? 'accent' : 'strong'} tabular style={{ flex: 1 }}>
                  {r.now}
                </Text>
                <Text variant="body" tabular style={{ flex: 1 }}>
                  {r.then}
                </Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text variant="body" color="muted">
          {bag ? `This is your first ${method.name} of ${bag.short}.` : 'Pick a bag and the next brew has something to stand beside.'}
        </Text>
      )}
      <Text variant="body">{compareSentence(change, recipe, last)}</Text>
      <Act {...props} label={change.what === 'grind' ? `Try grind ${change.to} next` : undefined} />
    </Card>
  );
}

function compareSentence(change: Change, r: Recipe, last?: Brew) {
  if (!last || change.what !== 'grind') return change.sentence;
  if (last.grind === r.grind) return `Same grind as last time, so it’s the grind to move. ${change.sentence}`;
  const went = r.grind < last.grind ? 'finer' : 'coarser';
  return `You went ${went} than last time, from ${last.grind} to ${r.grind}. ${change.sentence}`;
}

// --- 3. On the chart ----------------------------------------------------------

/** Every brew of this bag by grind and rating, this one marked, and a ring where to aim. */
function OnChart(props: Props & { change: Change }) {
  const { method, bag, recipe, rating, change } = props;
  const past = brewsOn(bag, method);
  const target = change.what === 'grind' ? change.to : undefined;
  return (
    <Card style={{ marginTop: 28, gap: 12 }}>
      <Text variant="label" color="accent">
        {bag ? `${bag.short} on the ${method.name}` : `This ${method.name}`}
      </Text>
      <AimChart brews={past} now={{ grind: recipe.grind, rating }} target={target} />
      <Text variant="body">
        {change.what === 'grind' || change.what === 'keep'
          ? change.sentence
          : `${change.sentence} The grind stays at ${recipe.grind}.`}
      </Text>
      <Act {...props} label={target !== undefined ? `Aim for ${target} next time` : undefined} />
    </Card>
  );
}

const HEIGHT = 168;
const PAD = { l: 26, r: 12, t: 22, b: 24 };

function AimChart({ brews, now, target }: { brews: Brew[]; now: { grind: number; rating: number | null }; target?: number }) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const grinds = [...brews.map((b) => b.grind), now.grind, ...(target !== undefined ? [target] : [])];
  const lo = Math.min(...grinds) - 1;
  const hi = Math.max(...grinds) + 1;
  const x = (g: number) => PAD.l + ((g - lo) / (hi - lo)) * (width - PAD.l - PAD.r);
  const y = (r: number) => PAD.t + (1 - (Math.max(2, r) - 2) / 3) * (HEIGHT - PAD.t - PAD.b);
  const ticks: number[] = [];
  for (let g = Math.ceil(lo); g <= hi; g++) if (hi - lo <= 8 || g % 2 === 0) ticks.push(g);
  const tick = { fontFamily: fonts.sans, fontSize: typeScale.caption.fontSize, fill: tones.soft.textMuted };
  const tag = { fontFamily: fonts.sansSemiBold, fontSize: typeScale.caption.fontSize, fill: tones.soft.textStrong };
  // The aim sits on the best rating seen, or 4.5 with nothing to go on.
  const aimY = y(Math.max(4.5, ...brews.map((b) => b.rating)));
  const label = `Ratings by grind setting.${now.rating ? ` This brew: ${now.rating} at grind ${now.grind}.` : ''}${target !== undefined ? ` Aim for grind ${target}.` : ''}`;

  return (
    <View onLayout={onLayout} style={{ height: HEIGHT, marginHorizontal: -space[1] }} role="img" aria-label={label}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {[2, 3, 4, 5].map((r) => (
            <Line key={r} x1={PAD.l} x2={width - PAD.r} y1={y(r)} y2={y(r)} stroke={color.border} strokeWidth={1} />
          ))}
          {[2, 3, 4, 5].map((r) => (
            <SvgText key={`r${r}`} x={PAD.l - 8} y={y(r) + 4} textAnchor="end" {...tick}>
              {r}
            </SvgText>
          ))}
          {ticks.map((g) => (
            <SvgText key={`g${g}`} x={x(g)} y={HEIGHT - 6} textAnchor="middle" {...tick}>
              {g}
            </SvgText>
          ))}
          {target !== undefined ? (
            <>
              <Line x1={x(target)} x2={x(target)} y1={PAD.t} y2={HEIGHT - PAD.b} stroke={color.accent} strokeWidth={1.5} strokeDasharray="3 4" />
              <Circle cx={x(target)} cy={aimY} r={9} fill="none" stroke={color.accent} strokeWidth={2} />
              <SvgText x={x(target)} y={PAD.t - 8} textAnchor="middle" {...tag}>
                Try {target}
              </SvgText>
            </>
          ) : null}
          {brews.map((b) => (
            <Circle key={b.n} cx={x(b.grind)} cy={y(b.rating)} r={4} fill={tones.soft.text} opacity={0.45} />
          ))}
          {now.rating ? (
            <>
              <Circle cx={x(now.grind)} cy={y(now.rating)} r={6} fill={color.accent} />
              <SvgText x={x(now.grind)} y={y(now.rating) + 20} textAnchor="middle" {...tag}>
                Now
              </SvgText>
            </>
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}

