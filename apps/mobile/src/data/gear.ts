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

export type OtherGear = { id: string; name: string; kind: string; icon: IconName };

export const other: OtherGear[] = [
  { id: 'stagg', name: 'Fellow Stagg EKG', kind: 'Kettle, set to 94 °C', icon: 'brew' },
  { id: 'pearl', name: 'Acaia Pearl', kind: 'Scale, 0.1 g', icon: 'gear' },
];

/** The grinder a method's usual recipe uses. */
export const grinderOf = (m: Method) => grinders.find((g) => g.id === kit[m.id]?.grinder)!;

// Gear changes live in memory until there's a real store, like bags do.
let gearVersion = 0;
const gearListeners = new Set<() => void>();
let gearSnapshot = { grinders: [...grinders], methods: [...methods], other: [...other] };
function emitGear() {
  gearVersion++;
  gearSnapshot = { grinders: [...grinders], methods: [...methods], other: [...other] };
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
export function addOther(o: Omit<OtherGear, 'id'>) {
  other.push({ ...o, id: `${o.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}` });
  emitGear();
}

/** Takes a kettle or scale out of your gear. Returns undo. */
export function removeOther(id: string) {
  const i = other.findIndex((o) => o.id === id);
  if (i < 0) return () => {};
  const [o] = other.splice(i, 1);
  emitGear();
  return () => {
    other.splice(i, 0, o!);
    emitGear();
  };
}

/** Changes a grinder's name, kind or range. */
export function updateGrinder(id: string, patch: Partial<Omit<Grinder, 'id'>>) {
  const i = grinders.findIndex((g) => g.id === id);
  if (i < 0) return;
  grinders[i] = { ...grinders[i]!, ...patch };
  emitGear();
}

/** Changes which brewer a method is, and the grinder it's ground on. */
export function updateKit(id: string, patch: Partial<{ brewer: string; grinder: string }>) {
  const k = kit[id];
  if (!k) return;
  kit[id] = { ...k, ...patch };
  emitGear();
}

/** Changes a kettle's or scale's name or kind. */
export function updateOther(id: string, patch: Partial<Omit<OtherGear, 'id'>>) {
  const i = other.findIndex((o) => o.id === id);
  if (i < 0) return;
  other[i] = { ...other[i]!, ...patch };
  emitGear();
}

/** The brewers ground on a grinder. A grinder can't be removed while any are. */
export const brewersOn = (grinderId: string) => methods.filter((m) => kit[m.id]?.grinder === grinderId);

/** Takes a grinder out of your gear, unless a brewer is ground on it. Returns undo. */
export function removeGrinder(id: string) {
  const i = grinders.findIndex((g) => g.id === id);
  if (i < 0 || brewersOn(id).length) return () => {};
  const [g] = grinders.splice(i, 1);
  emitGear();
  return () => {
    grinders.splice(i, 0, g!);
    emitGear();
  };
}

/** Takes a brewer out of your gear. Its recipes and brews stay, so undo brings it back whole. Returns undo. */
export function removeBrewer(id: string) {
  const i = methods.findIndex((m) => m.id === id);
  if (i < 0) return () => {};
  const [m] = methods.splice(i, 1);
  emitGear();
  return () => {
    methods.splice(i, 0, m!);
    emitGear();
  };
}

/** The last thing removed, for Gear's Undo toast. Taken once, so it shows once. */
let removed: { name: string; undo: () => void } | null = null;
export function noteRemoved(name: string, undo: () => void) {
  removed = { name, undo };
}
export function takeRemoved() {
  const r = removed;
  removed = null;
  return r;
}

/**
 * Grinders, brewers and the rest as one snapshot that changes when any of them
 * does. Read lists through this in components: the React Compiler can't see
 * changes to the module arrays themselves.
 */
export const useGear = () =>
  useSyncExternalStore(
    (l) => {
      gearListeners.add(l);
      return () => {
        gearListeners.delete(l);
      };
    },
    () => gearSnapshot,
    () => gearSnapshot,
  );

