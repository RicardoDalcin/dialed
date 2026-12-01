// Sample data until there's a real store. Shapes are what the screens need,
// not a storage schema. Dates are relative to now so the copy stays true.
import type { BoldTone, MethodIconName, TextureId } from '@dialed/native-ui';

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

export type Bag = {
  id: string;
  roaster: string;
  /** Full name, as printed on the bag. */
  name: string;
  /** What the person says out loud. */
  short: string;
  roasted: Date;
  /** Grams left. */
  left: number;
  weight: number;
  tone: BoldTone;
  texture: TextureId;
  /** The method this bag is usually brewed with. */
  usual: Method['id'];
};

export const openBags: Bag[] = [
  {
    id: 'pink-bourbon',
    roaster: 'Friedhats',
    name: 'Pink Bourbon, Thermal Shock Natural',
    short: 'Pink Bourbon',
    roasted: daysAgo(18),
    left: 142,
    weight: 250,
    tone: 'green',
    texture: 'm-bag-0',
    usual: 'v60',
  },
  {
    id: 'kiamaina',
    roaster: 'Tim Wendelboe',
    name: 'Kiamaina AA',
    short: 'Kiamaina AA',
    roasted: daysAgo(9),
    left: 198,
    weight: 250,
    tone: 'blue',
    texture: 'm-bag-1',
    usual: 'aero',
  },
  {
    id: 'gatomboya',
    roaster: 'Sey Coffee',
    name: 'Gatomboya Washed SL28/SL34',
    short: 'Gatomboya',
    roasted: daysAgo(31),
    left: 14,
    weight: 250,
    tone: 'orange',
    texture: 'm-bag-2',
    usual: 'v60',
  },
];

/** A brew logged without a bag: Home asks which one it was. */
export const unlinkedBrew = (() => {
  const at = new Date();
  at.setHours(7, 42, 0, 0);
  return { method: 'v60' as Method['id'], at };
})();
