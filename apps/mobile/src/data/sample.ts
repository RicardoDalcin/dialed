// Sample data until there's a real store. Shapes are what the screens need,
// not a storage schema. Dates are relative to now so the copy stays true.
import type { BoldTone, MethodIconName, TextureId } from '@dialed/native-ui';
import { useSyncExternalStore } from 'react';

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

const nb = '\u00a0'; // keeps a number and its unit together

export type Step = {
  /** The phase: "Bloom", "First pour". */
  kind: string;
  /** What to do, as an instruction: "Pour to 150 g". */
  action: string;
  /** How to do it well, in one sentence. */
  hint: string;
  /** Seconds from the start of the brew. */
  start: number;
  end: number;
};

export type Method = {
  id: string;
  /** What the person calls it. */
  name: string;
  kind: MethodIconName;
  tone: BoldTone;
  texture: TextureId;
  /** The usual recipe. */
  dose: number;
  /** Water in g, or the espresso yield. */
  water: number;
  grind: number;
  /** Back to back, from 0 to the planned length of the brew. */
  steps: Step[];
};

export const methods: Method[] = [
  {
    id: 'v60',
    name: 'V60',
    kind: 'pourover',
    tone: 'green',
    texture: 'p-v60',
    dose: 15,
    water: 250,
    grind: 22,
    steps: [
      { kind: 'Bloom', action: `Pour to 45${nb}g`, hint: 'Wet every ground, then wait.', start: 0, end: 45 },
      { kind: 'First pour', action: `Pour to 150${nb}g`, hint: 'Slow spirals from the centre out.', start: 45, end: 75 },
      { kind: 'Second pour', action: `Pour to 250${nb}g`, hint: 'Keep the bed level.', start: 75, end: 105 },
      { kind: 'Swirl', action: 'Swirl gently', hint: 'One soft swirl flattens the bed.', start: 105, end: 115 },
      { kind: 'Drawdown', action: 'Let it draw down', hint: 'Aim to finish around 3:00.', start: 115, end: 180 },
    ],
  },
  {
    id: 'aero',
    name: 'AeroPress',
    kind: 'other',
    tone: 'blue',
    texture: 'p-aero',
    dose: 17,
    water: 220,
    grind: 18,
    steps: [
      { kind: 'Pour', action: `Pour to 220${nb}g`, hint: 'All the water at once, then fit the plunger.', start: 0, end: 20 },
      { kind: 'Stir', action: 'Stir three times', hint: 'Back and forth, not round and round.', start: 20, end: 30 },
      { kind: 'Steep', action: 'Let it steep', hint: 'The plunger stops it dripping through.', start: 30, end: 105 },
      { kind: 'Press', action: 'Press slowly', hint: 'About 30 seconds. Stop at the hiss.', start: 105, end: 150 },
    ],
  },
  {
    id: 'moka',
    name: 'Bialetti Moka Express',
    kind: 'moka',
    tone: 'orange',
    texture: 'p-moka',
    dose: 16,
    water: 150,
    grind: 12,
    steps: [
      { kind: 'Heat', action: 'Medium heat, lid open', hint: 'Hot water in the base gets it going sooner.', start: 0, end: 180 },
      { kind: 'Flow', action: 'Watch it flow', hint: 'Turn the heat down once coffee appears.', start: 180, end: 270 },
      { kind: 'Stop', action: 'Cool the base', hint: 'Cold water on the base stops it before it sputters.', start: 270, end: 300 },
    ],
  },
  {
    id: 'espresso',
    name: 'Espresso',
    kind: 'espresso',
    tone: 'ink',
    texture: 'p-espresso',
    dose: 18,
    water: 36,
    grind: 6,
    steps: [
      { kind: 'Pre-infuse', action: 'Wait for the first drops', hint: 'They should show around 6 seconds.', start: 0, end: 6 },
      { kind: 'Extract', action: `Pull to 36${nb}g`, hint: 'Stop the shot when the scale reads 36 g.', start: 6, end: 28 },
    ],
  },
];

/** Planned length of a brew in seconds. */
export const brewLength = (m: Method) => m.steps.at(-1)?.end ?? 0;

export const methodById = (id: string) => methods.find((m) => m.id === id);

export type Brew = {
  /** Brew number for this bag, counting up. */
  n: number;
  method: Method['id'];
  grind: number;
  /** °C. */
  temp: number;
  /** 1–5, in halves. */
  rating: number;
  /** How the person described it, lower case: "balanced and sweet". */
  taste: string;
};

export type Bag = {
  id: string;
  roaster: string;
  /** Full name, as printed on the bag. */
  name: string;
  /** What the person says out loud. */
  short: string;
  /** "Huila, Colombia". */
  origin: string;
  roasted: Date;
  /** Grams left. */
  left: number;
  weight: number;
  tone: BoldTone;
  texture: TextureId;
  /** The method this bag is usually brewed with. */
  usual: Method['id'];
  /** Tasting notes from the roaster. */
  notes: string[];
  /** Whatever the bag says; any of these can be missing. */
  facts: { producer?: string; variety?: string; process?: string; altitude?: string };
  /** Oldest first. */
  brews: Brew[];
  /** When the whole bag went into the freezer. The days-off-roast clock stops while it's there. */
  frozen?: Date;
  /** Days spent in the freezer before the last thaw, taken off its days off roast. */
  frozenDays?: number;
  /**
   * The same-coffee link: bags of one coffee bought again share this key. It
   * groups their history only; no attribute is shared.
   */
  coffee?: string;
};

export const openBags: Bag[] = [
  {
    id: 'pink-bourbon',
    roaster: 'Friedhats',
    name: 'Finca La Esperanza Pink Bourbon, Thermal Shock Natural',
    short: 'Pink Bourbon',
    origin: 'Huila, Colombia',
    roasted: daysAgo(18),
    left: 142,
    weight: 250,
    tone: 'green',
    texture: 'm-bag-0',
    usual: 'v60',
    notes: ['Raspberry', 'Hibiscus', 'Cacao nib'],
    facts: { producer: 'Jairo Arcila', variety: 'Pink Bourbon', process: 'Thermal shock natural', altitude: `1,750${nb}m` },
    brews: [
      { n: 1, method: 'v60', grind: 18, temp: 94, rating: 2.5, taste: 'bitter and dry' },
      { n: 2, method: 'v60', grind: 19, temp: 94, rating: 3, taste: 'a bit bitter' },
      { n: 3, method: 'v60', grind: 20, temp: 94, rating: 3, taste: 'bitter at the end' },
      { n: 4, method: 'v60', grind: 23, temp: 94, rating: 4, taste: 'bright, light body' },
      { n: 5, method: 'v60', grind: 20, temp: 93, rating: 3.5, taste: 'heavy' },
      { n: 6, method: 'v60', grind: 24, temp: 94, rating: 3.5, taste: 'sour and thin' },
      { n: 7, method: 'v60', grind: 22, temp: 94, rating: 4.5, taste: 'balanced and sweet' },
      { n: 8, method: 'v60', grind: 21, temp: 94, rating: 4, taste: 'juicy' },
      { n: 9, method: 'v60', grind: 22, temp: 95, rating: 4, taste: 'sweet, a little flat' },
      { n: 10, method: 'v60', grind: 25, temp: 94, rating: 3, taste: 'sour' },
    ],
  },
  {
    id: 'kiamaina',
    roaster: 'Tim Wendelboe',
    name: 'Kiamaina AA',
    short: 'Kiamaina AA',
    origin: 'Nyeri, Kenya',
    roasted: daysAgo(9),
    left: 198,
    weight: 250,
    tone: 'blue',
    texture: 'm-bag-1',
    usual: 'aero',
    notes: ['Blackcurrant', 'Grapefruit'],
    facts: { variety: 'SL28, SL34', process: 'Washed' },
    brews: [
      { n: 1, method: 'aero', grind: 18, temp: 92, rating: 3.5, taste: 'sharp, needs rest' },
      { n: 2, method: 'aero', grind: 17, temp: 92, rating: 4, taste: 'opening up' },
    ],
  },
  {
    id: 'gatomboya',
    roaster: 'Sey Coffee',
    name: 'Gatomboya Washed SL28/SL34',
    short: 'Gatomboya',
    origin: 'Nyeri, Kenya',
    roasted: daysAgo(31),
    left: 14,
    weight: 250,
    tone: 'orange',
    texture: 'm-bag-2',
    usual: 'v60',
    notes: ['Tomato leaf', 'Red currant', 'Cane sugar'],
    facts: { producer: 'Gatomboya Cooperative', variety: 'SL28, SL34', process: 'Washed', altitude: `1,800${nb}m` },
    brews: [
      { n: 1, method: 'v60', grind: 21, temp: 95, rating: 4, taste: 'juicy' },
      { n: 2, method: 'v60', grind: 22, temp: 95, rating: 4.5, taste: 'sweet and savoury' },
      { n: 3, method: 'v60', grind: 22, temp: 96, rating: 4.5, taste: 'perfect' },
      { n: 4, method: 'espresso', grind: 6, temp: 93, rating: 3, taste: 'too sharp as espresso' },
      { n: 5, method: 'v60', grind: 23, temp: 95, rating: 4, taste: 'a little thin' },
    ],
  },
];

export const bagById = (id: string) => openBags.find((b) => b.id === id);

// Bags added in the app live in memory until there's a real store.
let bagsSnapshot = [...openBags];
const bagListeners = new Set<() => void>();

function emit() {
  bagsSnapshot = [...openBags];
  bagListeners.forEach((l) => l());
}

export function addBag(b: Bag) {
  openBags.push(b);
  emit();
}

/** Sets the grams left, as a new bag object so screens holding the old one re-render. */
export function setLeft(id: string, left: number) {
  const i = openBags.findIndex((b) => b.id === id);
  if (i < 0) return;
  const b = openBags[i]!;
  openBags[i] = { ...b, left: Math.max(0, Math.min(Math.round(left), b.weight)) };
  emit();
}

/** Changes some of a bag's facts, as a new bag object so screens holding the old one re-render. */
export function updateBag(id: string, patch: Partial<Omit<Bag, 'id' | 'brews'>>) {
  const i = openBags.findIndex((b) => b.id === id);
  if (i < 0) return;
  const b = openBags[i]!;
  const next = { ...b, ...patch };
  next.left = Math.max(0, Math.min(Math.round(next.left), next.weight));
  openBags[i] = next;
  emit();
}

/** Puts the whole bag in the freezer, stopping its days off roast. */
export function freezeBag(id: string, at = new Date()) {
  const b = bagById(id);
  if (b && !b.frozen) updateBag(id, { frozen: at });
}

/** Takes it out again; the days it spent frozen don't count towards its age. */
export function thawBag(id: string, at = new Date()) {
  const b = bagById(id);
  if (!b?.frozen) return;
  const days = Math.floor((at.getTime() - b.frozen.getTime()) / DAY);
  updateBag(id, { frozen: undefined, frozenDays: (b.frozenDays ?? 0) + days });
}

/** Takes a bag off the shelf. Returns it and where it was, to put it back. */
export function removeBag(id: string) {
  const i = openBags.findIndex((b) => b.id === id);
  if (i < 0) return undefined;
  const [bag] = openBags.splice(i, 1);
  emit();
  return { bag: bag!, index: i };
}

export function restoreBag(bag: Bag, index: number) {
  openBags.splice(Math.min(index, openBags.length), 0, bag);
  emit();
}

/** The open bags, re-rendering when one is added. */
export const useOpenBags = () =>
  useSyncExternalStore(
    (l) => {
      bagListeners.add(l);
      return () => {
        bagListeners.delete(l);
      };
    },
    () => bagsSnapshot,
    () => bagsSnapshot,
  );

/** One open bag, re-rendering when it changes. Undefined once it's finished. */
export const useBag = (id: string) => useOpenBags().find((b) => b.id === id);

/** The highest-rated brew, the newest one on a tie. */
export const bestBrew = (b: Bag) =>
  b.brews.reduce<Brew | undefined>((best, x) => (!best || x.rating >= best.rating ? x : best), undefined);

/** A brew logged without a bag: Home asks which one it was. */
export const unlinkedBrew = (() => {
  const at = new Date();
  at.setHours(7, 42, 0, 0);
  return { method: 'v60' as Method['id'], at };
})();
