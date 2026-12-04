// PROTO:unfinished — the brews that still need something: a bag, a rating, or both. Delete with src/proto.
// Built on the Journal's sample entries, so resolving one shows up there too.
import { useSyncExternalStore } from 'react';

import type { Acidity, Body } from '@/data/advice';
import { entries, linkBag, type Entry } from '@/data/journal';
import { bagById, methodById, setLeft, type Bag } from '@/data/sample';

import { useLoop } from '../brew-loop/store';

const DAY = 24 * 60 * 60 * 1000;

// Worst content, guaranteed whatever the seed did: a Rate-later AeroPress from
// yesterday, and an espresso from two days ago with neither a bag nor a rating.
(function seed() {
  // Fast refresh runs this again; seed once.
  if (entries.some((e) => e.id === 'shot-draft')) return;
  const now = Date.now();
  const yesterday = entries.find((e) => e.method.id === 'aero' && e.bag && e.rating && now - e.at.getTime() > DAY / 2 && now - e.at.getTime() < 2 * DAY);
  if (yesterday) yesterday.rating = undefined;
  else {
    const at = new Date(now - DAY);
    at.setHours(16, 10, 0, 0);
    entries.push({ id: 'later-aero', at, method: methodById('aero')!, bag: bagById('kiamaina'), grind: 17, seconds: 152 });
  }
  const at = new Date(now - 2 * DAY);
  at.setHours(9, 5, 0, 0);
  entries.push({ id: 'shot-draft', at, method: methodById('espresso')!, grind: 6, seconds: 31 });
  entries.sort((a, b) => b.at.getTime() - a.at.getTime());
})();

let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};

/** Re-renders when a draft is resolved, and whenever the brew loop saves a new one. */
export function useDrafts() {
  // The list comes from mutable sample data, not from the snapshot, so the compiler must not cache it.
  'use no memo';
  useLoop();
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => version,
    () => version,
  );
  // Fresh copies each change: the React Compiler memoizes on identity, and resolving mutates the sample entries.
  return drafts().map((e) => ({ ...e }));
}

/** The Journal's own entry behind a copy. */
const real = (e: Entry) => entries.find((x) => x.id === e.id) ?? e;

/** What a brew is still missing. */
export type Missing = 'bag' | 'rating' | 'both';
export const missingOf = (e: Entry): Missing | undefined => (!e.bag && !e.rating ? 'both' : !e.bag ? 'bag' : !e.rating ? 'rating' : undefined);

/** Unfinished brews from the last week, newest first. Older ones stay in the Journal, quietly. */
export const drafts = () => entries.filter((e) => missingOf(e) && Date.now() - e.at.getTime() < 7 * DAY);

export const missingWords: Record<Missing, string> = { bag: 'No bag', rating: 'Not rated', both: 'No bag' };

/** "This morning at 7:42", "Yesterday at 16:10", "Tue at 9:05". */
export function when(d: Date, now = new Date()) {
  const t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / DAY);
  if (days === 0) return d.getHours() < 12 ? `This morning at ${t}` : `Today at ${t}`;
  if (days === 1) return `Yesterday at ${t}`;
  return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} at ${t}`;
}

/** The question a draft asks, as a sentence. */
export function question(e: Entry) {
  const m = missingOf(e);
  const w = when(e.at).replace(/^This/, 'this').replace(/^Yesterday/, 'yesterday').replace(/^Today/, 'today');
  if (m === 'rating') return `How was the ${e.method.name} with ${e.bag!.short} ${w}?`;
  return `You brewed a ${e.method.name} ${w} but didn’t pick a bag. Which was it?`;
}

/** Links the bag and takes the dose off it. Returns undo. */
export function pickBag(copy: Entry, bag: Bag) {
  const e = real(copy);
  const dose = e.method.dose;
  const before = bag.left;
  linkBag(e, bag);
  setLeft(bag.id, bag.left - dose);
  emit();
  return () => {
    e.bag = undefined;
    setLeft(bag.id, before);
    emit();
  };
}

export function rate(copy: Entry, rating: number, acidity?: Acidity | null, body?: Body | null) {
  const e = real(copy);
  const before = { rating: e.rating, acidity: e.acidity, body: e.body };
  e.rating = rating;
  if (acidity) e.acidity = (acidity[0]!.toUpperCase() + acidity.slice(1)) as Entry['acidity'];
  if (body) e.body = (body[0]!.toUpperCase() + body.slice(1)) as Entry['body'];
  emit();
  return () => {
    Object.assign(e, before);
    emit();
  };
}

/** Throws a draft away. Returns undo. */
export function discard(copy: Entry) {
  const e = real(copy);
  const i = entries.indexOf(e);
  if (i >= 0) entries.splice(i, 1);
  emit();
  return () => {
    entries.splice(Math.min(i, entries.length), 0, e);
    entries.sort((a, b) => b.at.getTime() - a.at.getTime());
    emit();
  };
}
