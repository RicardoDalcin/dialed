// PROTO:grinder — what the three grinder pages share: the brews ground on one grinder, grouped. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Icon, Surface, Text, radii, space, tones } from '@dialed/native-ui';
import { View } from 'react-native';

import { grinderOf, type Grinder } from '@/data/gear';
import { entries, score } from '@/data/journal';
import { methodById, methods, type Bag, type Method } from '@/data/sample';

/** One brew, as far as the grinder is concerned. */
export type Use = { at: Date; method: Method; bag?: Bag; grind: number; rating?: number };

export type Summary = {
  uses: Use[];
  lo: number;
  hi: number;
  /** Highest rated, the newest on a tie. */
  best?: Use;
  /** Settings of the latest brews, newest first. */
  recent: number[];
};

/** Every logged brew made with this grinder, newest first. */
export function usesOf(g: Grinder): Use[] {
  const out: Use[] = [];
  for (const e of entries) {
    const m = methodById(e.method.id);
    if (!m || grinderOf(m)?.id !== g.id) continue;
    out.push({ at: e.at, method: m, bag: e.bag, grind: e.grind, rating: e.rating });
  }
  return out;
}

export function summarize(uses: Use[]): Summary {
  let best: Use | undefined;
  for (const u of uses) if (u.rating !== undefined && (!best || u.rating > best.rating!)) best = u;
  const grinds = uses.map((u) => u.grind);
  return {
    uses,
    lo: grinds.length ? Math.min(...grinds) : 0,
    hi: grinds.length ? Math.max(...grinds) : 0,
    best,
    recent: grinds.slice(0, 6),
  };
}

/** The methods ground on this grinder, each with what's been brewed on it. Methods never brewed still show. */
export function byMethod(g: Grinder, uses: Use[]) {
  return methods
    .filter((m) => grinderOf(m)?.id === g.id)
    .map((m) => ({ method: m, ...summarize(uses.filter((u) => u.method.id === m.id)) }));
}

/** The bags ground on this grinder, most brewed first. */
export function byBag(uses: Use[]) {
  const groups = new Map<string, { bag: Bag; uses: Use[] }>();
  for (const u of uses) {
    if (!u.bag) continue;
    const key = `${u.bag.id}:${u.method.id}`;
    const g = groups.get(key) ?? { bag: u.bag, uses: [] };
    g.uses.push(u);
    groups.set(key, g);
  }
  return [...groups.values()]
    .map((g) => ({ bag: g.bag, method: g.uses[0]!.method, ...summarize(g.uses) }))
    .sort((a, b) => b.uses.length - a.uses.length);
}

/** "18–25", or "22" when it never moved. */
export const span = (s: { lo: number; hi: number }) => (s.lo === s.hi ? String(s.lo) : `${s.lo}–${s.hi}`);

export const brews = (n: number) => `${n} brew${n === 1 ? '' : 's'}`;

/** The method's colour disc, as on Gear. */
export function Disc({ method: m, size = 36 }: { method: Method; size?: number }) {
  return (
    <Surface tone={m.tone} style={{ width: size, height: size, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={m.kind} size={20} color={tones[m.tone].text} />
    </Surface>
  );
}

/** "★ 4.5", in the accent star. */
export function Stars({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[0.5] }} aria-label={`${score(rating)} stars`}>
      <Icon name="star" size={20} color={tones.cream.textAccent} />
      <Text variant="body" color="strong" tabular>
        {score(rating)}
      </Text>
    </View>
  );
}

/** A labelled number in a row of three. */
export function Fact({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
      <Text variant="caption">{label}</Text>
      <Text variant="bodyLarge" color="strong" tabular numberOfLines={1}>
        {value}
      </Text>
      {detail ? (
        <Text variant="caption" tabular numberOfLines={1}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}
