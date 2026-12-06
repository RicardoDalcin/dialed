// Sample history of finished bags until there's a real store. Deliberately
// awkward: an 80-character name, a bag that ran out unbrewed, a roaster with one bag.
import type { BoldTone, TagTone, TextureId } from '@dialed/native-ui';
import { useSyncExternalStore } from 'react';

import { bestBrew, methodById, removeBag, restoreBag, type Bag, type Brew } from './sample';

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

export type FinishedBag = {
  id: string;
  roaster: string;
  name: string;
  origin: string;
  roasted: Date;
  finished: Date;
  brews: number;
  /** Average rating, if it was ever rated. */
  average?: number;
  tone: BoldTone;
  texture: TextureId;
  /** Asked when it was finished, if it was. */
  again?: Again;
  /** Anything to remember about it. */
  note?: string;
  /** What you'd say out loud, as on the open bag. */
  short?: string;
  /** Grams it came with. */
  weight?: number;
  /** The method it usually went through. */
  usual?: string;
  /** Its highest-rated brew, to start the next bag of it from. */
  best?: Brew;
  /** The same-coffee link it had, if any (see `Bag.coffee`). */
  coffee?: string;
  /** Roaster's tasting notes, carried to a repurchase. */
  notes?: string[];
};

export type Again = 'yes' | 'maybe' | 'no';

export const finishedBags: FinishedBag[] = [
  {
    id: 'esmeralda',
    roaster: 'Onyx Coffee Lab',
    name: 'Hacienda La Esmeralda Geisha, Jaramillo Mario San José Lot, Washed, Competition Reserve',
    origin: 'Boquete, Panama',
    roasted: daysAgo(70),
    finished: daysAgo(38),
    brews: 9,
    average: 4.4,
    tone: 'blue',
    texture: 'm-bag-1',
    short: 'La Esmeralda Geisha',
    weight: 100,
    usual: 'v60',
    best: { n: 6, method: 'v60', grind: 24, temp: 93, rating: 5, taste: 'jasmine, so clear' },
    again: 'maybe',
    note: 'Stunning, but not at that price for every day.',
  },
  {
    id: 'daterra',
    roaster: 'Friedhats',
    name: 'Daterra Sweet Collection',
    origin: 'Cerrado, Brazil',
    roasted: daysAgo(60),
    finished: daysAgo(33),
    brews: 14,
    average: 3.8,
    tone: 'green',
    texture: 'm-bag-0',
    short: 'Daterra Sweet Collection',
    weight: 250,
    usual: 'aero',
    best: { n: 9, method: 'aero', grind: 16, temp: 90, rating: 4.5, taste: 'nutty, chocolate' },
    again: 'no',
  },
  {
    id: 'kiambu',
    roaster: 'Square Mile',
    name: 'Kenya Kiambu AA',
    origin: 'Kiambu, Kenya',
    roasted: daysAgo(55),
    finished: daysAgo(29),
    brews: 11,
    average: 4.1,
    tone: 'orange',
    texture: 'm-bag-2',
    short: 'Kiambu AA',
    weight: 250,
    usual: 'v60',
    best: { n: 7, method: 'v60', grind: 21, temp: 96, rating: 4.5, taste: 'blackcurrant, juicy' },
    again: 'yes',
  },
  {
    id: 'decaf',
    roaster: 'Tim Wendelboe',
    name: 'Decaf, sugarcane process',
    origin: 'Huila, Colombia',
    roasted: daysAgo(80),
    finished: daysAgo(45),
    brews: 0,
    tone: 'green',
    texture: 'm-bag-0',
  },
  {
    id: 'gesha-village',
    roaster: 'Friedhats',
    name: 'Gesha Village Oma',
    origin: 'Bench Maji, Ethiopia',
    roasted: daysAgo(95),
    finished: daysAgo(62),
    brews: 7,
    average: 4.6,
    tone: 'blue',
    texture: 'm-bag-1',
    short: 'Gesha Village Oma',
    weight: 250,
    usual: 'v60',
    best: { n: 5, method: 'v60', grind: 23, temp: 94, rating: 5, taste: 'bergamot and peach' },
    notes: ['Bergamot', 'Peach', 'Jasmine'],
    again: 'yes',
    note: 'Best bag this year. Grind coarser than you think.',
  },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (d: Date) => `${d.getDate()} ${months[d.getMonth()]}`;

// Bags finished in the app live in memory until there's a real store.
let finishedSnapshot = [...finishedBags];
const finishedListeners = new Set<() => void>();
function emitFinished() {
  finishedSnapshot = [...finishedBags];
  finishedListeners.forEach((l) => l());
}

/** Finished bags, most recently finished first, re-rendering when one is added. */
export const useFinishedBags = () =>
  useSyncExternalStore(
    (l) => {
      finishedListeners.add(l);
      return () => {
        finishedListeners.delete(l);
      };
    },
    () => finishedSnapshot,
    () => finishedSnapshot,
  );

/** Average of a bag's brew ratings to one decimal, if it was ever brewed. */
export const averageRating = (b: Bag) =>
  b.brews.length ? Math.round((b.brews.reduce((s, x) => s + x.rating, 0) / b.brews.length) * 10) / 10 : undefined;

/**
 * Moves an open bag to Finished, with whatever was said about it. Returns
 * undo, which puts it back on the shelf where it was.
 */
export function finishBag(bag: Bag, review: { again?: Again; note?: string } = {}) {
  const removed = removeBag(bag.id);
  const done: FinishedBag = {
    id: bag.id,
    roaster: bag.roaster,
    name: bag.name,
    origin: bag.origin,
    roasted: bag.roasted,
    finished: new Date(),
    brews: bag.brews.length,
    average: averageRating(bag),
    tone: bag.tone,
    texture: bag.texture,
    short: bag.short,
    weight: bag.weight,
    usual: bag.usual,
    best: bestBrew(bag),
    coffee: bag.coffee,
    notes: bag.notes,
    ...review,
  };
  finishedBags.unshift(done);
  emitFinished();
  return () => {
    const i = finishedBags.indexOf(done);
    if (i >= 0) finishedBags.splice(i, 1);
    emitFinished();
    if (removed) restoreBag(removed.bag, removed.index);
  };
}

/** One brew's worth on the bag's usual method. */
export const doseOf = (b: Bag) => methodById(b.usual)?.dose ?? 15;

export const brewsLeft = (b: Bag) => Math.floor(b.left / doseOf(b));

/** "about 9 V60s", "one V60", "not quite a V60". */
export function brewsLeftWords(b: Bag) {
  const n = brewsLeft(b);
  const m = methodById(b.usual)?.name ?? 'brew';
  return n === 0 ? `not quite a ${m}` : n === 1 ? `one ${m}` : `about ${n} ${m}s`;
}

export const score = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1));

/** "5 brews, ★ 4.0 on average. The best was No. 3 on the V60 at grind 22: perfect." */
export function bagStory(b: Bag) {
  const avg = averageRating(b);
  const best = bestBrew(b);
  if (!best || avg === undefined) return 'You never brewed it.';
  const m = methodById(best.method);
  const count = `${b.brews.length} brew${b.brews.length === 1 ? '' : 's'}, ★ ${score(avg)} on average.`;
  return `${count} The best was No. ${best.n}${m ? ` on the ${m.name}` : ''} at grind ${best.grind}: ${best.taste}.`;
}

export const againTag: Record<Again, { label: string; tone: TagTone }> = {
  yes: { label: 'You’d buy it again', tone: 'positive' },
  maybe: { label: 'Maybe again', tone: 'neutral' },
  no: { label: 'Not again', tone: 'attention' },
};

/** Days from the roast to the last of it. */
export const lasted = (b: FinishedBag) => Math.max(1, Math.round((b.finished.getTime() - b.roasted.getTime()) / DAY));

/** "Roasted 26 Sep and finished 32 days later, after 9 brews. ★ 4.4 on average." */
export function finishedStory(b: FinishedBag) {
  const life = `Roasted ${shortDate(b.roasted)} and finished ${lasted(b)} days later`;
  if (!b.brews) return `${life}, never brewed.`;
  return `${life}, after ${b.brews} brew${b.brews === 1 ? '' : 's'}.${b.average ? ` ★ ${score(b.average)} on average.` : ''}`;
}

/** "Grind 23 on the V60, 94 °C: bergamot and peach." */
export function bestLine(b: FinishedBag) {
  if (!b.best) return undefined;
  const m = methodById(b.best.method);
  return `Grind ${b.best.grind}${m ? ` on the ${m.name}` : ''}, ${b.best.temp}\u00a0°C: ${b.best.taste}.`;
}
