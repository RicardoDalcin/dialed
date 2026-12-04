// PROTO:settings — the preferences all three settings versions edit, kept in memory. Delete with src/proto.
// Defaults follow the PRD: metric, a 10-minute Rate later, rest windows per method type.
import { Share } from 'react-native';
import { useSyncExternalStore } from 'react';

import { finishedBags } from '@/data/beans';
import { entries } from '@/data/journal';
import { methods, openBags } from '@/data/sample';

export type Units = 'metric' | 'imperial';
export type RestKey = 'pourover' | 'immersion' | 'espresso' | 'moka' | 'cold';
export type Rest = 'early' | 'usual' | 'late';
export type RateLater = '5' | '10' | '20' | 'off';
export type Ratio = '15' | '16' | '17';

export type Prefs = {
  units: Units;
  ratio: Ratio;
  rateLater: RateLater;
  haptics: boolean;
  sound: boolean;
  rest: Record<RestKey, Rest>;
  /** Sample sign-in: nothing really talks to Apple or Clerk yet. */
  account: { since: Date } | null;
};

let prefs: Prefs = {
  units: 'metric',
  ratio: '16',
  rateLater: '10',
  haptics: true,
  sound: true,
  rest: { pourover: 'usual', immersion: 'usual', espresso: 'usual', moka: 'usual', cold: 'usual' },
  account: null,
};
const listeners = new Set<() => void>();

export function usePrefs() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => prefs,
    () => prefs,
  );
}

export function setPrefs(change: Partial<Prefs>) {
  prefs = { ...prefs, ...change };
  listeners.forEach((l) => l());
}

export const setRest = (k: RestKey, r: Rest) => setPrefs({ rest: { ...prefs.rest, [k]: r } });

// ——— Words and values ———

const nb = ' ';

/** Days off roast each preset means, per method type. The PRD leaves the real numbers open. */
export const restDays: Record<RestKey, Record<Rest, [number, number]>> = {
  pourover: { early: [4, 21], usual: [7, 30], late: [14, 45] },
  immersion: { early: [3, 21], usual: [5, 30], late: [10, 40] },
  espresso: { early: [7, 28], usual: [10, 35], late: [18, 50] },
  moka: { early: [4, 21], usual: [7, 30], late: [14, 45] },
  cold: { early: [3, 30], usual: [5, 40], late: [10, 60] },
};

export const restNames: Record<RestKey, string> = {
  pourover: 'Pour-over',
  immersion: 'Immersion',
  espresso: 'Espresso',
  moka: 'Moka',
  cold: 'Cold brew',
};

export const restWords = (k: RestKey, r: Rest) => {
  const [a, b] = restDays[k][r];
  return `${a}–${b}${nb}days`;
};

export const rateLaterWords: Record<RateLater, string> = { '5': '5 minutes', '10': '10 minutes', '20': '20 minutes', off: 'never' };

/** "15 g to 250 g" or "0.53 oz to 8.8 oz", for a dose at the chosen ratio. */
export function ratioExample(p: Prefs, dose = 15) {
  const water = dose * Number(p.ratio);
  if (p.units === 'metric') return `${dose}${nb}g to ${water}${nb}g`;
  return `${(dose / 28.35).toFixed(2)}${nb}oz to ${(water / 28.35).toFixed(1)}${nb}oz`;
}

/** The usual V60 (15 g of coffee to 250 g of water) in the chosen units. */
export const usualWords = (p: Prefs) =>
  p.units === 'metric' ? `15${nb}g · 250${nb}g` : `0.53${nb}oz · 8.8${nb}oz`;

export const tempWords = (p: Prefs) => (p.units === 'metric' ? `94${nb}°C` : `201${nb}°F`);

// ——— Profile numbers ———

export function stats() {
  const rated = entries.filter((e) => e.rating !== undefined);
  const avg = rated.reduce((s, e) => s + e.rating!, 0) / Math.max(rated.length, 1);
  const counts = new Map<string, number>();
  for (const e of entries) counts.set(e.method.name, (counts.get(e.method.name) ?? 0) + 1);
  const favorite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    brews: entries.length,
    average: avg.toFixed(1),
    bags: openBags.length + finishedBags.length,
    finished: finishedBags.length,
    favorite,
  };
}

// ——— Export ———

/** Everything as JSON, the PRD's insurance against lock-in. Shared through the system sheet. */
export async function exportAll(): Promise<string> {
  const data = {
    exportedAt: new Date().toISOString(),
    app: 'Dialed',
    preferences: { ...prefs, account: undefined },
    methods,
    bags: openBags,
    finishedBags,
    brews: entries.map((e) => ({ ...e, method: e.method.id, bag: e.bag?.id })),
  };
  const json = JSON.stringify(data, null, 2);
  const kb = Math.max(1, Math.round(json.length / 1024));
  try {
    await Share.share({ title: 'dialed-export.json', message: json });
    return `Exported ${entries.length} brews and ${openBags.length + finishedBags.length} bags (${kb}${nb}KB).`;
  } catch {
    return `Couldn’t open the share sheet. The export is ${kb}${nb}KB.`;
  }
}

/** Pretends to sign in with Apple, so the signed-in state can be judged. */
export function fakeSignIn(): Promise<void> {
  return new Promise((resolve) =>
    setTimeout(() => {
      setPrefs({ account: { since: new Date() } });
      resolve();
    }, 700),
  );
}
