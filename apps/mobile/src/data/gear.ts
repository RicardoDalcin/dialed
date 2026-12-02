// Sample gear until there's a real store. Deliberately awkward: two grinders on
// different scales, a long machine name, a kettle and scale with no recipe.
import type { IconName } from '@dialed/native-ui';

import type { Method } from './sample';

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
