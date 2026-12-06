// PROTO:recipe — the recipe being edited, what its brewer type allows, and the pieces the three versions share. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Chip, IconButton, Text, color, elevation, layout, radii, space, tones, typeScale } from '@dialed/native-ui';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { typeOf, type MethodType } from '@/data/gear';
import { saveRecipe, type NamedRecipe } from '@/data/recipes';
import { brewLength, type Method, type Step } from '@/data/sample';

const nb = ' ';

/** What a step does. The PRD's six: pour, wait, stir, swirl, press, flip. */
export type Verb = 'pour' | 'wait' | 'stir' | 'swirl' | 'press' | 'flip';
export const verbs: Verb[] = ['pour', 'wait', 'stir', 'swirl', 'press', 'flip'];
export const verbLabel: Record<Verb, string> = { pour: 'Pour', wait: 'Wait', stir: 'Stir', swirl: 'Swirl', press: 'Press', flip: 'Flip' };

export type EditStep = {
  key: number;
  /** The phase name shown on the timer: "Bloom", "First pour". */
  name: string;
  verb: Verb;
  /** Pour to this many grams on the scale. Pours only. */
  target?: number;
  seconds: number;
  hint: string;
};

/** Recipe parts that only some brewer types have. Switched on by type, or by hand. */
export type Cap = 'steps' | 'steep' | 'shot' | 'filter';
export const capLabel: Record<Cap, string> = { steps: 'Steps', steep: 'Steep time', shot: 'Shot time', filter: 'Filter' };

/** The PRD's capability table: yes is on, "optional" and no can be switched on. */
const builtIn: Record<MethodType, Cap[]> = {
  'pour-over': ['steps', 'filter'],
  immersion: ['steps', 'steep'],
  hybrid: ['steps', 'steep', 'filter'],
  espresso: ['shot'],
  moka: ['steps'],
  'cold brew': ['steep'],
};

export const filters = ['Paper', 'Metal', 'Cloth', 'Wave paper'] as const;

export type Draft = {
  name: string;
  dose: number;
  water: number;
  grind: number;
  temp: number;
  steps: EditStep[];
  filter: string;
  /** Seconds; hours for cold brew. */
  steep: number;
  /** Target shot time, seconds. */
  shotLo: number;
  shotHi: number;
  preinfusion: number;
  /** Capabilities switched on beyond the type's own. */
  extra: Cap[];
};

// Recipe parts the sample data has no field for yet, kept per brewer while the app runs.
const extras = new Map<string, Omit<Draft, 'name' | 'dose' | 'water' | 'grind' | 'steps'>>();

let nextKey = 1;
export const newKey = () => nextKey++;

const pourTo = /^Pour to (\d+)/;

function verbOf(s: Step): Verb {
  const k = `${s.kind} ${s.action}`.toLowerCase();
  if (pourTo.test(s.action) || k.includes('pour')) return 'pour';
  if (k.includes('stir')) return 'stir';
  if (k.includes('swirl')) return 'swirl';
  if (k.includes('press') || k.includes('pull')) return 'press';
  if (k.includes('flip')) return 'flip';
  return 'wait';
}

export function toEdit(s: Step): EditStep {
  const t = pourTo.exec(s.action);
  return { key: newKey(), name: s.kind, verb: verbOf(s), target: t ? Number(t[1]) : undefined, seconds: s.end - s.start, hint: s.hint };
}

export function draftOf(m: Method, r: NamedRecipe): Draft {
  const t = typeOf(m);
  const saved = extras.get(r.id);
  return {
    name: r.name,
    dose: r.dose,
    water: r.water,
    grind: r.grind,
    steps: r.steps.map(toEdit),
    temp: saved?.temp ?? (t === 'cold brew' ? 20 : t === 'espresso' ? 93 : 94),
    filter: saved?.filter ?? 'Paper',
    steep: saved?.steep ?? (t === 'cold brew' ? 16 : 120),
    shotLo: saved?.shotLo ?? Math.max(20, brewLength(m) - 3),
    shotHi: saved?.shotHi ?? brewLength(m) + 3,
    preinfusion: saved?.preinfusion ?? 6,
    extra: saved?.extra ?? [],
  };
}

export const capsOf = (m: Method, d: Draft) => new Set<Cap>([...builtIn[typeOf(m)], ...d.extra]);
/** What can be switched on for this brewer beyond its type. */
export const extraCaps = (m: Method): Cap[] => (['steps', 'steep', 'shot', 'filter'] as Cap[]).filter((c) => !builtIn[typeOf(m)].includes(c));

/** What a step does, as the timer reads it: "Pour to 150 g". */
function action(s: EditStep) {
  if (s.verb === 'pour') return s.target ? `Pour to ${s.target}${nb}g` : 'Pour';
  if (s.verb === 'wait') return s.name.toLowerCase() === 'drawdown' ? 'Let it draw down' : 'Let it sit';
  if (s.verb === 'stir') return 'Stir gently';
  if (s.verb === 'swirl') return 'Swirl gently';
  if (s.verb === 'press') return 'Press slowly';
  return 'Flip it over';
}

export function save(m: Method, r: NamedRecipe, d: Draft) {
  let at = 0;
  const steps: Step[] = d.steps.map((s) => {
    const start = at;
    at += s.seconds;
    return { kind: s.name, action: action(s), hint: s.hint, start, end: at };
  });
  // A brewer without steps still needs one step, so the timer knows how long it runs.
  const fallback: Step[] =
    typeOf(m) === 'espresso' || capsOf(m, d).has('shot')
      ? [{ kind: 'Extract', action: `Pull to ${d.water}${nb}g`, hint: `Aim for ${d.shotLo}–${d.shotHi} seconds.`, start: 0, end: d.shotHi }]
      : [{ kind: 'Steep', action: 'Let it steep', hint: '', start: 0, end: d.steep }];
  const { name, dose, water, grind, steps: _, ...rest } = d;
  saveRecipe({ ...r, name: name.trim() || 'Untitled', dose, water, grind, steps: steps.length ? steps : fallback });
  extras.set(r.id, rest);
}

/** Water follows the dose at the same ratio; pours keep their share of the water. */
export function setDose(d: Draft, dose: number): Draft {
  return scaleWater({ ...d, dose }, Math.round(dose * (d.water / d.dose)));
}

export function setRatio(d: Draft, r: number): Draft {
  return scaleWater(d, Math.round(d.dose * r));
}

export function scaleWater(d: Draft, water: number): Draft {
  const k = water / d.water;
  const pours = d.steps.filter((s) => s.verb === 'pour' && s.target);
  const last = pours.at(-1);
  return {
    ...d,
    water,
    steps: d.steps.map((s) => (s.verb === 'pour' && s.target ? { ...s, target: s === last ? water : Math.round(s.target * k) } : s)),
  };
}

export const ratioOf = (d: { dose: number; water: number }) => d.water / d.dose;

/** "1:16.7", "1:2". */
export const ratioText = (d: { dose: number; water: number }) => {
  const r = ratioOf(d);
  return `1:${Number.isInteger(r) ? r : r.toFixed(1)}`;
};

export const typeName: Record<MethodType, string> = {
  'pour-over': 'Pour-over',
  immersion: 'Immersion',
  hybrid: 'Hybrid',
  espresso: 'Espresso',
  moka: 'Moka pot',
  'cold brew': 'Cold brew',
};

export const isShot = (m: Method) => typeOf(m) === 'espresso';
export const waterLabel = (m: Method) => (isShot(m) ? 'Yield' : 'Water');

/** "0:45", "1:05". */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** "0:45" → 45, "18,5" → 18.5, "250 g" → 250. Undefined when there's no number in it. */
export function parseNumber(t: string) {
  const c = /^\s*(\d+):(\d{1,2})\s*$/.exec(t);
  if (c) return Number(c[1]) * 60 + Number(c[2]);
  const n = parseFloat(t.replace(',', '.').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : undefined;
}

/**
 * A number with − and + either side, and the number itself a field you can
 * type into. Typing takes any value in range; the buttons move by `step`.
 * PROTO: promoting it means a `Stepper` in native-ui, with its doc.
 */
export function Stepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  format = String,
  detail,
  unit,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  format?: (v: number) => string;
  detail?: string;
  /** Shown after the number while typing, as a reminder: "g", "°C". */
  unit?: string;
}) {
  const round = (v: number) => Math.round(v * 100) / 100;
  const clamp = (v: number) => round(Math.min(max, Math.max(min, v)));
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const n = draft === null ? undefined : parseNumber(draft);
    if (n !== undefined) onChange(clamp(n));
    setDraft(null);
  };
  const editing = draft !== null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[1.5] }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={1}>
          {label}
        </Text>
        {detail ? (
          <Text variant="caption" tabular numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
      <IconButton icon="minus" label={`Less ${label.toLowerCase()}`} disabled={value <= min} onPress={() => onChange(clamp(value - step))} />
      <TextInput
        aria-label={label}
        value={editing ? draft : format(value)}
        onFocus={() => setDraft(format === clock ? format(value) : String(value))}
        onChangeText={setDraft}
        onBlur={commit}
        onSubmitEditing={commit}
        selectTextOnFocus
        keyboardType={format === clock ? 'numbers-and-punctuation' : 'decimal-pad'}
        returnKeyType="done"
        placeholder={unit}
        style={{
          ...typeScale.bodyLarge,
          fontVariant: ['tabular-nums'],
          color: tones.soft.textStrong,
          textAlign: 'center',
          width: 84,
          height: layout.hit,
          borderRadius: radii.sm,
          // A quiet field: it reads as a number until you touch it, then as something to type in.
          backgroundColor: editing ? color.surfaceRaised : 'transparent',
          boxShadow: editing ? elevation.ring : undefined,
        }}
      />
      <IconButton icon="plus" label={`More ${label.toLowerCase()}`} disabled={value >= max} onPress={() => onChange(clamp(value + step))} />
    </View>
  );
}

/** A hairline between rows in a card. */
export const Divider = () => <View style={{ height: 1, backgroundColor: color.divider }} />;

/** The extra fields this brewer's type has, or that were switched on: filter, steep, shot. */
export function TypeFields({ m, d, set }: { m: Method; d: Draft; set: (p: Partial<Draft>) => void }) {
  const caps = capsOf(m, d);
  const cold = typeOf(m) === 'cold brew';
  return (
    <>
      {caps.has('filter') ? (
        <View style={{ gap: space[2], paddingVertical: space[1.5] }}>
          <Text variant="body" color="strong">
            Filter
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {filters.map((f) => (
              <Chip key={f} selected={d.filter === f} onPress={() => set({ filter: f })}>
                {f}
              </Chip>
            ))}
          </View>
        </View>
      ) : null}
      {caps.has('steep') ? (
        cold ? (
          <Stepper label="Steep" value={d.steep} min={6} max={36} onChange={(steep) => set({ steep })} format={(h) => `${h}${nb}h`} detail="In the fridge" />
        ) : (
          <Stepper label="Steep" value={d.steep} step={15} min={15} max={600} onChange={(steep) => set({ steep })} format={clock} detail="Before you press or drain" />
        )
      ) : null}
      {caps.has('shot') ? (
        <>
          <Stepper label="Shot from" value={d.shotLo} min={10} max={d.shotHi - 1} onChange={(shotLo) => set({ shotLo })} format={(s) => `${s}${nb}s`} detail="The timer shows this band" />
          <Stepper label="Shot to" value={d.shotHi} min={d.shotLo + 1} max={60} onChange={(shotHi) => set({ shotHi })} format={(s) => `${s}${nb}s`} />
          <Stepper label="Pre-infusion" value={d.preinfusion} min={0} max={20} onChange={(preinfusion) => set({ preinfusion })} format={(s) => `${s}${nb}s`} />
        </>
      ) : null}
    </>
  );
}

/** Chips that switch on what this brewer's type leaves out, like steps on a lever espresso. */
export function ExtraToggles({ m, d, set }: { m: Method; d: Draft; set: (p: Partial<Draft>) => void }) {
  const caps = extraCaps(m);
  if (!caps.length) return null;
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="label" role="heading">
        Also track
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {caps.map((c) => {
          const on = d.extra.includes(c);
          return (
            <Chip key={c} selected={on} onPress={() => set({ extra: on ? d.extra.filter((x) => x !== c) : [...d.extra, c] })}>
              {capLabel[c]}
            </Chip>
          );
        })}
      </View>
    </View>
  );
}
