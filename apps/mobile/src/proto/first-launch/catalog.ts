// PROTO:first-launch — the brewer and grinder catalogs first launch picks from. Delete with src/proto.
// Starter recipes are placeholders until the PRD's open question ("starter recipe for each
// catalog brewer") is answered. `runs` is the sample method the timer can already play.
import type { BoldTone, MethodIconName } from '@dialed/native-ui';
import { useSyncExternalStore } from 'react';

const nb = ' ';

export type CatalogBrewer = {
  id: string;
  name: string;
  type: 'Pour-over' | 'Immersion' | 'Hybrid' | 'Espresso' | 'Moka' | 'Cold brew';
  icon: MethodIconName;
  tone: BoldTone;
  /** The starter recipe, as a detail line. */
  starter: string;
  /** Which sample method the timer runs for it. */
  runs: 'v60' | 'aero' | 'moka' | 'espresso';
};

export const brewers: CatalogBrewer[] = [
  { id: 'v60', name: 'V60', type: 'Pour-over', icon: 'pourover', tone: 'green', starter: `15${nb}g · 250${nb}g · 3:00`, runs: 'v60' },
  { id: 'aeropress', name: 'AeroPress', type: 'Hybrid', icon: 'other', tone: 'blue', starter: `17${nb}g · 220${nb}g · 2:30`, runs: 'aero' },
  { id: 'kalita', name: 'Kalita Wave', type: 'Pour-over', icon: 'pourover', tone: 'green', starter: `20${nb}g · 320${nb}g · 3:30`, runs: 'v60' },
  { id: 'chemex', name: 'Chemex', type: 'Pour-over', icon: 'pourover', tone: 'green', starter: `30${nb}g · 500${nb}g · 4:30`, runs: 'v60' },
  { id: 'origami', name: 'Origami', type: 'Pour-over', icon: 'pourover', tone: 'green', starter: `15${nb}g · 240${nb}g · 2:45`, runs: 'v60' },
  { id: 'french', name: 'French press', type: 'Immersion', icon: 'frenchpress', tone: 'blue', starter: `30${nb}g · 500${nb}g · 4:00`, runs: 'aero' },
  { id: 'clever', name: 'Clever Dripper', type: 'Hybrid', icon: 'other', tone: 'blue', starter: `20${nb}g · 320${nb}g · 3:30`, runs: 'aero' },
  { id: 'moka', name: 'Moka pot', type: 'Moka', icon: 'moka', tone: 'orange', starter: `16${nb}g · 150${nb}g · 5:00`, runs: 'moka' },
  { id: 'espresso', name: 'Espresso machine', type: 'Espresso', icon: 'espresso', tone: 'ink', starter: `18${nb}g → 36${nb}g · 0:28`, runs: 'espresso' },
  { id: 'cold', name: 'Cold brew', type: 'Cold brew', icon: 'other', tone: 'ink', starter: `80${nb}g · 1${nb}l · 16${nb}h`, runs: 'aero' },
];

export type CatalogGrinder = { id: string; name: string; scale: string };

export const grinderCatalog: CatalogGrinder[] = [
  { id: 'c40', name: 'Comandante C40', scale: 'Clicks, 0–40' },
  { id: 'jultra', name: '1Zpresso J-Ultra', scale: 'Rotations and number' },
  { id: 'c3', name: 'Timemore C3', scale: 'Clicks, 0–36' },
  { id: 'encore', name: 'Baratza Encore', scale: 'Steps, 1–40' },
  { id: 'ode', name: 'Fellow Ode Gen 2', scale: 'Dial, 1–11' },
  { id: 'niche', name: 'Niche Zero', scale: 'Dial, 0–50' },
];

/** What first launch has collected so far. It survives flipping between versions. */
type Setup = { brewers: string[]; grinder: string | null; customGrinder: string };
let setup: Setup = { brewers: [], grinder: null, customGrinder: '' };
const listeners = new Set<() => void>();

export function useSetup() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => setup,
    () => setup,
  );
}

export function updateSetup(change: Partial<Setup>) {
  setup = { ...setup, ...change };
  listeners.forEach((l) => l());
}

export function toggleBrewer(id: string) {
  updateSetup({ brewers: setup.brewers.includes(id) ? setup.brewers.filter((b) => b !== id) : [...setup.brewers, id] });
}

export const brewerById = (id: string) => brewers.find((b) => b.id === id);

/** "V60 and AeroPress", "V60, Chemex and AeroPress". */
export function listWords(names: string[]) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
