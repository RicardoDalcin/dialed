// Sample gear until there's a real store. Deliberately awkward: two grinders on
// different scales, a long machine name, a kettle and scale with no recipe.
import type { IconName } from '@dialed/native-ui';
import { useSyncExternalStore } from 'react';

import { methods, type Method } from './sample';

export type Grinder = { id: string; name: string; kind: string; min: number; max: number; unit: string };

export const grinders: Grinder[] = [
  { id: 'c40', name: 'Comandante C40 MK4', kind: 'Hand grinder, Nitro Blade burrs', min: 0, max: 40, unit: 'clicks' },
  { id: 'niche', name: 'Niche Zero', kind: 'Electric, 63 mm conical', min: 0, max: 50, unit: 'steps' },
];

/** Which grinder and which exact brewer each method uses. */
export const kit: Record<string, { brewer: string; grinder: string }> = {
  v60: { brewer: 'Hario V60 02, ceramic', grinder: 'c40' },
  aero: { brewer: 'AeroPress Go', grinder: 'c40' },
  moka: { brewer: 'Bialetti Moka Express, 3 cup', grinder: 'c40' },
  espresso: { brewer: 'Gaggia Classic Pro with 9 bar spring and PID', grinder: 'niche' },
};

export const other: { name: string; kind: string; icon: IconName }[] = [
  { name: 'Fellow Stagg EKG', kind: 'Kettle, set to 94 °C', icon: 'brew' },
  { name: 'Acaia Pearl', kind: 'Scale, 0.1 g', icon: 'gear' },
];

/** The grinder a method's usual recipe uses. */
export const grinderOf = (m: Method) => grinders.find((g) => g.id === kit[m.id]?.grinder)!;

// Gear changes live in memory until there's a real store, like bags do.
let gearVersion = 0;
const gearListeners = new Set<() => void>();
function emitGear() {
  gearVersion++;
  gearListeners.forEach((l) => l());
}

/** Re-renders when a grinder or brewer is added or a recipe changes. Read `grinders` and `methods` as usual. */
export const useGearVersion = () =>
  useSyncExternalStore(
    (l) => {
      gearListeners.add(l);
      return () => {
        gearListeners.delete(l);
      };
    },
    () => gearVersion,
    () => gearVersion,
  );

export function addGrinder(g: Grinder) {
  grinders.push(g);
  emitGear();
}

/** Adds a brewer: a method with its usual recipe, and the brewer and grinder behind it. */
export function addBrewer(m: Method, brewer: string, grinder: string) {
  methods.push(m);
  kit[m.id] = { brewer, grinder };
  emitGear();
}

/** Changes a method's usual recipe, as a new object so screens holding the old one re-render. */
export function updateMethod(id: string, patch: Partial<Omit<Method, 'id'>>) {
  const i = methods.findIndex((m) => m.id === id);
  if (i < 0) return;
  methods[i] = { ...methods[i]!, ...patch };
  emitGear();
}

/** The kind of brewer, which decides what its recipe holds. */
export type MethodType = 'pour-over' | 'immersion' | 'hybrid' | 'espresso' | 'moka' | 'cold brew';

/** Set for brewers added in the app; the sample ones are worked out from their icon. */
export const methodTypes: Record<string, MethodType> = { aero: 'hybrid' };

export function typeOf(m: Method): MethodType {
  const set = methodTypes[m.id];
  if (set) return set;
  if (m.kind === 'pourover') return 'pour-over';
  if (m.kind === 'espresso') return 'espresso';
  if (m.kind === 'moka') return 'moka';
  return 'immersion';
}

/** Adds a kettle, scale or anything else that doesn't change a recipe. */
export function addOther(o: (typeof other)[number]) {
  other.push(o);
  emitGear();
}
