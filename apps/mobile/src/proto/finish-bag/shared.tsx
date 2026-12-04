// PROTO:finish-bag — pieces the three finishing versions share. Delete with src/proto.
import { useRouter } from 'expo-router';

import { averageRating, finishBag, type Again } from '@/data/beans';
import { grams } from '@/data/format';
import { bestBrew, methodById, type Bag } from '@/data/sample';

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

/** "There's still 142 g in it." when it isn't near empty, else nothing. */
export const stillIn = (b: Bag) => (b.left >= doseOf(b) ? `There’s still ${grams(b.left)} in it.` : undefined);

/** Finishes the bag. `leave` goes to Shelf, where it now sits under Finished. Returns undo. */
export function useFinish(bag: Bag) {
  const router = useRouter();
  return (review: { again?: Again; note?: string } = {}, leave = true) => {
    const undo = finishBag(bag, review);
    if (leave) router.navigate('/beans');
    return undo;
  };
}
