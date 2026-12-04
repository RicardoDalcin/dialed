// PROTO:repurchase — finding the bag you're adding among the ones you've had, and the
// same-coffee link between them. Delete with src/proto (the link field lives on Bag).
import type { BoldTone, TextureId } from '@dialed/native-ui';

import { averageRating, finishedBags, shortDate } from '@/data/beans';
import { shortName } from '@/data/new-bag';
import { bestBrew, methodById, openBags, updateBag, type Bag, type Brew } from '@/data/sample';

/** A bag you've had or still have, as much as a repurchase needs of it. */
export type Past = {
  id: string;
  roaster: string;
  name: string;
  short: string;
  origin: string;
  /** Undefined while it's still open. */
  finished?: Date;
  brews: number;
  average?: number;
  best?: Brew;
  usual?: string;
  weight?: number;
  notes?: string[];
  coffee?: string;
  tone: BoldTone;
  texture: TextureId;
  again?: 'yes' | 'maybe' | 'no';
  note?: string;
};

const fromOpen = (b: Bag): Past => ({
  ...b,
  brews: b.brews.length,
  average: averageRating(b),
  best: bestBrew(b),
});

/** Open bags first, then finished ones, newest first. */
export const pastBags = (): Past[] => [
  ...openBags.map(fromOpen),
  ...finishedBags.map((f) => ({ ...f, short: f.short ?? shortName(f.name) })),
];

// Words that say how it was processed or graded, not which coffee it is.
const noise = /^(washed|natural|honey|anaerobic|lot|aa|ab|the|and|of|de|la|el|process|reserve)$/;
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !noise.test(w));
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * The bag you've had that this one looks like: same roaster, and most of the
 * shorter name's words in the other. Undefined when nothing is close.
 */
export function findSame(d: { roaster: string; name: string }, except?: string): Past | undefined {
  const mine = words(d.name);
  if (!d.roaster.trim() || mine.length === 0) return undefined;
  return pastBags().find((p) => {
    if (p.id === except || !same(p.roaster, d.roaster)) return false;
    const theirs = words(p.name);
    const [short, long] = mine.length <= theirs.length ? [mine, theirs] : [theirs, mine];
    const hits = short.filter((w) => long.includes(w)).length;
    return hits / short.length >= 0.6;
  });
}

/** The key both bags share once linked: the first link names it. */
export const coffeeKey = (p: Past) => p.coffee ?? `${p.roaster}-${p.short}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Marks the past bag with the link too, so either one finds the other. */
export function linkPast(p: Past) {
  const key = coffeeKey(p);
  const open = openBags.find((b) => b.id === p.id);
  if (open && !open.coffee) updateBag(open.id, { coffee: key });
  const done = finishedBags.find((b) => b.id === p.id);
  if (done) done.coffee = key;
  return key;
}

/** The other bags of this one's coffee, newest first. */
export const sameCoffee = (bag: Bag) => (bag.coffee ? pastBags().filter((p) => p.coffee === bag.coffee && p.id !== bag.id) : []);

/** "finished 3 Oct", "still open". */
export const whenLine = (p: Past) => (p.finished ? `finished ${shortDate(p.finished)}` : 'still open');

/** "★ 4.6 over 7 brews, best at grind 23 on the V60." */
export function pastStory(p: Past) {
  if (!p.brews) return 'You never brewed it.';
  const avg = p.average === undefined ? '' : `★ ${Number.isInteger(p.average) ? p.average : p.average.toFixed(1)} over `;
  const m = p.best ? methodById(p.best.method) : undefined;
  const best = p.best ? `, best at grind ${p.best.grind}${m ? ` on the ${m.name}` : ''}` : '';
  return `${avg}${p.brews} brew${p.brews === 1 ? '' : 's'}${best}.`;
}
