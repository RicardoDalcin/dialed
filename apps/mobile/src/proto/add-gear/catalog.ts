// PROTO:add-gear — a small catalog of common grinders and brewers, and how adding one turns into gear. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import type { BoldTone, MethodIconName, TextureId } from '@dialed/native-ui';

import { addBrewer, addGrinder, addOther, grinders, kit, methodTypes, other, type Grinder, type MethodType } from '@/data/gear';
import type { Method, Step } from '@/data/sample';

const nb = ' ';

export type Kind = 'grinder' | 'brewer' | 'other';
export const kindLabel: Record<Kind, string> = { grinder: 'Grinder', brewer: 'Brewer', other: 'Kettle or scale' };

/** How a grinder counts its settings. Inline grinders default to stepless (the PRD). */
export type Scale = 'clicks' | 'dial' | 'rotations' | 'stepless';
export const scaleLabel: Record<Scale, string> = { clicks: 'Clicks', dial: 'Dial number', rotations: 'Rotations', stepless: 'Stepless' };
const scaleUnit: Record<Scale, string> = { clicks: 'clicks', dial: 'on the dial', rotations: 'rotations', stepless: 'on the dial' };

export type CatalogGrinder = { name: string; kind: string; scale: Scale; min: number; max: number };

export const grinderCatalog: CatalogGrinder[] = [
  { name: 'Comandante C40 MK4', kind: 'Hand grinder, Nitro Blade burrs', scale: 'clicks', min: 0, max: 40 },
  { name: '1Zpresso K-Ultra', kind: 'Hand grinder, 48 mm burrs', scale: 'clicks', min: 0, max: 100 },
  { name: 'Timemore C3', kind: 'Hand grinder, S2C burrs', scale: 'clicks', min: 0, max: 36 },
  { name: 'Kingrinder K6', kind: 'Hand grinder, 48 mm burrs', scale: 'clicks', min: 0, max: 240 },
  { name: 'Baratza Encore ESP', kind: 'Electric, 40 mm conical', scale: 'dial', min: 1, max: 40 },
  { name: 'Fellow Ode Gen 2', kind: 'Electric, 64 mm flat', scale: 'dial', min: 1, max: 31 },
  { name: 'Niche Zero', kind: 'Electric, 63 mm conical', scale: 'dial', min: 0, max: 50 },
  { name: 'DF64 Gen 2', kind: 'Electric, 64 mm flat', scale: 'dial', min: 0, max: 90 },
  { name: 'Eureka Mignon Specialita', kind: 'Electric, 55 mm flat', scale: 'stepless', min: 0, max: 10 },
];

export const brewerTypes: MethodType[] = ['pour-over', 'immersion', 'hybrid', 'espresso', 'moka', 'cold brew'];
export const typeLabel: Record<MethodType, string> = {
  'pour-over': 'Pour-over',
  immersion: 'Immersion',
  hybrid: 'Hybrid',
  espresso: 'Espresso',
  moka: 'Moka pot',
  'cold brew': 'Cold brew',
};
export const typeHint: Record<MethodType, string> = {
  'pour-over': 'You pour water through it: V60, Kalita, Chemex.',
  immersion: 'The coffee steeps, then you pour it off: French press.',
  hybrid: 'Steeps, then drains or presses through a filter: AeroPress, Clever.',
  espresso: 'A machine pushes water through at pressure.',
  moka: 'A stovetop pot that pushes water up with steam.',
  'cold brew': 'Steeps cold for hours.',
};

export type CatalogBrewer = { name: string; short: string; type: MethodType; icon: MethodIconName; dose: number; water: number };

export const brewerCatalog: CatalogBrewer[] = [
  { name: 'Hario V60 02', short: 'V60', type: 'pour-over', icon: 'pourover', dose: 15, water: 250 },
  { name: 'Kalita Wave 185', short: 'Kalita', type: 'pour-over', icon: 'pourover', dose: 20, water: 320 },
  { name: 'Chemex 6 cup', short: 'Chemex', type: 'pour-over', icon: 'pourover', dose: 30, water: 500 },
  { name: 'Origami Dripper M', short: 'Origami', type: 'pour-over', icon: 'pourover', dose: 15, water: 250 },
  { name: 'AeroPress Original', short: 'AeroPress', type: 'hybrid', icon: 'other', dose: 17, water: 220 },
  { name: 'Clever Dripper', short: 'Clever', type: 'hybrid', icon: 'other', dose: 18, water: 300 },
  { name: 'French press', short: 'French press', type: 'immersion', icon: 'frenchpress', dose: 30, water: 500 },
  { name: 'Bialetti Moka Express, 3 cup', short: 'Moka pot', type: 'moka', icon: 'moka', dose: 16, water: 150 },
  { name: 'Espresso machine', short: 'Espresso', type: 'espresso', icon: 'espresso', dose: 18, water: 36 },
  { name: 'Cold brew jar', short: 'Cold brew', type: 'cold brew', icon: 'other', dose: 80, water: 1000 },
];

export type CatalogOther = { name: string; kind: string; icon: 'brew' | 'gear' };
export const otherCatalog: CatalogOther[] = [
  { name: 'Fellow Stagg EKG', kind: 'Kettle, with temperature control', icon: 'brew' },
  { name: 'Hario Buono', kind: 'Kettle, no temperature control', icon: 'brew' },
  { name: 'Timemore Black Mirror Basic', kind: 'Scale, 0.1 g', icon: 'gear' },
  { name: 'Acaia Pearl', kind: 'Scale, 0.1 g', icon: 'gear' },
];

const toneOf: Record<MethodType, { tone: BoldTone; texture: TextureId }> = {
  'pour-over': { tone: 'green', texture: 'p-v60' },
  immersion: { tone: 'blue', texture: 'p-aero' },
  hybrid: { tone: 'blue', texture: 'p-aero' },
  'cold brew': { tone: 'blue', texture: 'p-aero' },
  moka: { tone: 'orange', texture: 'p-moka' },
  espresso: { tone: 'ink', texture: 'p-espresso' },
};

const iconOf: Record<MethodType, MethodIconName> = {
  'pour-over': 'pourover',
  immersion: 'frenchpress',
  hybrid: 'other',
  'cold brew': 'other',
  moka: 'moka',
  espresso: 'espresso',
};

/** Where on a grinder's range each type usually starts: fine for espresso, coarse for cold brew. */
const startAt: Record<MethodType, number> = { espresso: 0.15, moka: 0.3, 'pour-over': 0.55, hybrid: 0.45, immersion: 0.7, 'cold brew': 0.85 };

/** A starter recipe for the type, so the timer can run it straight away. */
function starterSteps(type: MethodType, water: number, dose: number): Step[] {
  const s = (kind: string, action: string, hint: string, start: number, end: number) => ({ kind, action, hint, start, end });
  const bloom = Math.min(water, dose * 3);
  const mid = Math.round(bloom + (water - bloom) / 2);
  switch (type) {
    case 'pour-over':
      return [
        s('Bloom', `Pour to ${bloom}${nb}g`, 'Wet every ground, then wait.', 0, 45),
        s('First pour', `Pour to ${mid}${nb}g`, 'Slow spirals from the centre out.', 45, 75),
        s('Second pour', `Pour to ${water}${nb}g`, 'Keep the bed level.', 75, 105),
        s('Drawdown', 'Let it draw down', 'Aim to finish around 3:00.', 105, 180),
      ];
    case 'hybrid':
      return [
        s('Pour', `Pour to ${water}${nb}g`, 'All the water at once.', 0, 20),
        s('Stir', 'Stir gently', 'Three times, back and forth.', 20, 30),
        s('Steep', 'Let it steep', 'Lid on.', 30, 120),
        s('Drain', 'Press slowly', 'Stop when it hisses or drains.', 120, 150),
      ];
    case 'immersion':
      return [
        s('Pour', `Pour to ${water}${nb}g`, 'All the water at once.', 0, 20),
        s('Steep', 'Let it sit', 'Lid on, plunger up.', 20, 240),
        s('Press', 'Press slowly', 'Then pour it all out.', 240, 270),
      ];
    case 'moka':
      return [
        s('Heat', 'Medium heat, lid open', 'Hot water in the base gets it going sooner.', 0, 180),
        s('Flow', 'Watch it flow', 'Turn the heat down once coffee appears.', 180, 270),
      ];
    case 'espresso':
      return [s('Extract', `Pull to ${water}${nb}g`, 'Stop the shot at the yield.', 0, 28)];
    case 'cold brew':
      return [s('Steep', 'Let it steep', 'In the fridge, about 16 hours.', 0, 60)];
  }
}

const slug = (name: string) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}-${Date.now().toString(36)}`;

/** Adds a grinder. Just a name makes a stepless one from 0 to 10, which the PRD asks for inline. */
export function makeGrinder(g: { name: string; kind?: string; scale?: Scale; min?: number; max?: number }): Grinder {
  const scale = g.scale ?? 'stepless';
  const out: Grinder = {
    id: slug(g.name),
    name: g.name.trim(),
    kind: g.kind ?? (scale === 'stepless' ? 'Stepless grinder' : `${scaleLabel[scale]} grinder`),
    min: g.min ?? 0,
    max: g.max ?? 10,
    unit: scaleUnit[scale],
  };
  addGrinder(out);
  return out;
}

/** Adds a brewer with a starter recipe on the given grinder. */
export function makeBrewer(b: { name: string; short?: string; type: MethodType; grinder?: string; dose?: number; water?: number }) {
  const g = grinders.find((x) => x.id === b.grinder) ?? grinders[0]!;
  const cat = brewerCatalog.find((c) => c.type === b.type);
  const dose = b.dose ?? cat?.dose ?? 15;
  const water = b.water ?? cat?.water ?? 250;
  const m: Method = {
    id: slug(b.short ?? b.name),
    name: (b.short ?? b.name).trim(),
    kind: brewerCatalog.find((c) => c.name === b.name)?.icon ?? iconOf[b.type],
    ...toneOf[b.type],
    dose,
    water,
    grind: Math.round(g.min + (g.max - g.min) * startAt[b.type]),
    steps: starterSteps(b.type, water, dose),
  };
  methodTypes[m.id] = b.type;
  addBrewer(m, b.name.trim(), g.id);
  return m;
}

export function makeOther(o: { name: string; kind: string; icon: 'brew' | 'gear' }) {
  addOther({ name: o.name.trim(), kind: o.kind, icon: o.icon });
}

/** Already in your gear, by name. */
export const owned = (name: string) =>
  grinders.some((g) => g.name === name) || other.some((o) => o.name === name) || Object.values(kit).some((k) => k.brewer.startsWith(name));
