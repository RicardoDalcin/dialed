// PROTO:finished-bag — what the three finished-bag versions share. Delete with src/proto.
import type { TagTone } from '@dialed/native-ui';
import { useRouter } from 'expo-router';

import { shortDate, type Again, type FinishedBag } from '@/data/beans';
import { methodById } from '@/data/sample';

const DAY = 24 * 60 * 60 * 1000;

export const score = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1));

export const againTag: Record<Again, { label: string; tone: TagTone }> = {
  yes: { label: 'You’d buy it again', tone: 'positive' },
  maybe: { label: 'Maybe again', tone: 'neutral' },
  no: { label: 'Not again', tone: 'attention' },
};

/** Days from the roast to the last of it. */
export const lasted = (b: FinishedBag) => Math.max(1, Math.round((b.finished.getTime() - b.roasted.getTime()) / DAY));

/** "Roasted 26 Sep and gone 32 days later, after 9 brews. ★ 4.4 on average." */
export function finishedStory(b: FinishedBag) {
  const life = `Roasted ${shortDate(b.roasted)} and finished ${lasted(b)} days later`;
  if (!b.brews) return `${life}, never brewed.`;
  return `${life}, after ${b.brews} brew${b.brews === 1 ? '' : 's'}.${b.average ? ` ★ ${score(b.average)} on average.` : ''}`;
}

/** "Grind 23 on the V60, 94 °C: bergamot and peach." */
export function bestLine(b: FinishedBag) {
  if (!b.best) return undefined;
  const m = methodById(b.best.method);
  return `Grind ${b.best.grind}${m ? ` on the ${m.name}` : ''}, ${b.best.temp} °C: ${b.best.taste}.`;
}

export function useFinishedNav() {
  const router = useRouter();
  return {
    open: (b: { id: string }) => router.push({ pathname: '/bag/past/[id]', params: { id: b.id } }),
    again: (b: { id: string }) => router.push({ pathname: '/bag/new', params: { again: b.id } }),
  };
}
