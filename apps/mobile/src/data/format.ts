import type { TagTone } from '@dialed/native-ui';

import type { Bag, Method } from './sample';

const nb = '\u00a0'; // keeps a number and its unit on one line

export const grams = (g: number) => `${g}${nb}g`;

export const timeOfDay = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

/** "15 g · 250 g" for filter and immersion, "18 g → 36 g" for espresso. */
export const recipe = (m: Method) =>
  m.kind === 'espresso' ? `${grams(m.dose)} → ${grams(m.water)}` : `${grams(m.dose)} · ${grams(m.water)}`;

/** Days since the roast, not counting days in the freezer: a frozen bag's clock stands still. */
export const daysOffRoast = (b: Bag, now = new Date()) =>
  Math.floor(((b.frozen ?? now).getTime() - b.roasted.getTime()) / (24 * 60 * 60 * 1000)) - (b.frozenDays ?? 0);

export type BagState = 'resting' | 'peak' | 'low' | 'frozen';

/** Under 30 g is one brew or less; under 10 days most light roasts are still degassing. */
export function bagState(b: Bag): BagState {
  if (b.frozen) return 'frozen';
  if (b.left < 30) return 'low';
  return daysOffRoast(b) < 10 ? 'resting' : 'peak';
}

export const bagStateLabel: Record<BagState, string> = {
  peak: 'In its window',
  resting: 'Still resting',
  low: 'Almost out',
  frozen: 'Frozen',
};

export const bagStateTone: Record<BagState, TagTone> = { peak: 'positive', resting: 'neutral', low: 'neutral', frozen: 'neutral' };

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return 'Up late';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const stateOrder: Record<BagState, number> = { peak: 0, resting: 1, low: 2, frozen: 3 };

/** Bags in their window first, then resting ones, then the last few grams, then the freezer. */
export const sortBags = (bags: Bag[]) => [...bags].sort((a, b) => stateOrder[bagState(a)] - stateOrder[bagState(b)]);
