// The brews ground on one grinder, grouped by method and by bag, for the grinder page.
import { grinderOf, type Grinder } from '@/data/gear';
import { entries } from '@/data/journal';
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
