// PROTO:edit-bag — what the three editing versions share: a bag as an editable draft, and saving it. Delete with src/proto.
import { Share } from 'react-native';

import { shortDate } from '@/data/beans';
import { daysOffRoast } from '@/data/format';
import { missing, shortName, type Draft } from '@/data/new-bag';
import { bestBrew, freezeBag, thawBag, updateBag, type Bag } from '@/data/sample';

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole calendar days from that date to today. */
export const daysSince = (d: Date) => Math.max(0, Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY));

/** New bag's draft, plus what only an open bag has: what's left, and whether it's in the freezer. */
export type BagEdit = Draft & { left: number; frozen: boolean };

export const editOf = (b: Bag): BagEdit => ({
  roaster: b.roaster,
  name: b.name,
  origin: b.origin,
  roastedDaysAgo: daysSince(b.roasted),
  weight: b.weight,
  usual: b.usual,
  notes: b.notes.join(', '),
  left: b.left,
  frozen: !!b.frozen,
});

export const editMissing = (e: BagEdit) => missing(e);

/** Saves whatever changed between `before` and `e`. A full bag that changes size stays full. */
export function saveEdit(bag: Bag, before: BagEdit, e: BagEdit) {
  const wasFull = before.left === before.weight && e.left === before.left;
  updateBag(bag.id, {
    roaster: e.roaster.trim(),
    name: e.name.trim(),
    short: e.name.trim() === bag.name ? bag.short : shortName(e.name),
    origin: e.origin.trim(),
    weight: e.weight,
    left: wasFull ? e.weight : Math.min(e.left, e.weight),
    usual: e.usual,
    notes: e.notes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    // Only a changed date is rewritten, so an untouched one keeps its time of day.
    ...(e.roastedDaysAgo !== before.roastedDaysAgo ? { roasted: new Date(Date.now() - e.roastedDaysAgo * DAY) } : {}),
  });
  if (e.frozen && !bag.frozen) freezeBag(bag.id);
  if (!e.frozen && bag.frozen) thawBag(bag.id);
}

export const toggleFrozen = (bag: Bag) => (bag.frozen ? thawBag(bag.id) : freezeBag(bag.id));

/** "In the freezer since 4 Dec, held at 18 days off roast." */
export const frozenLine = (b: Bag) =>
  b.frozen ? `In the freezer since ${shortDate(b.frozen)}, held at ${daysOffRoast(b)} days off roast.` : undefined;

export function shareBag(bag: Bag) {
  const best = bestBrew(bag);
  Share.share({ message: `${bag.name} from ${bag.roaster}. ${best ? `Best so far: grind ${best.grind}, ${best.taste}.` : ''}` }).catch(() => {});
}
