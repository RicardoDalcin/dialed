// Named recipes until there's a real store. A brewer can have several (Tetsu's 4:6
// beside Hoffmann's one cup); one is its standard, and the standard's numbers are
// what the method itself carries, so the timer and Home keep reading `Method`.
import { useSyncExternalStore } from 'react';

import { typeOf, updateMethod } from './gear';
import { methods, type Method, type Step } from './sample';

const nb = ' ';

export type NamedRecipe = {
  id: string;
  methodId: string;
  name: string;
  /** Where it came from, when it isn't your own: "Tetsu Kasuya", "copied from V60". */
  credit?: string;
  dose: number;
  water: number;
  grind: number;
  steps: Step[];
};

const s = (kind: string, action: string, hint: string, start: number, end: number): Step => ({ kind, action, hint, start, end });

const recipes: NamedRecipe[] = [];
/** The standard recipe of each method, by method id. */
const standard: Record<string, string> = {};

let seeded = false;
function seed() {
  if (seeded) return;
  seeded = true;
  for (const m of methods) {
    const id = `${m.id}-everyday`;
    recipes.push({ id, methodId: m.id, name: 'Everyday', dose: m.dose, water: m.water, grind: m.grind, steps: m.steps });
    standard[m.id] = id;
  }
  recipes.push(
    {
      id: 'v60-tetsu',
      methodId: 'v60',
      name: '4:6 method',
      credit: 'Tetsu Kasuya',
      dose: 20,
      water: 300,
      grind: 26,
      steps: [
        s('First pour', `Pour to 50${nb}g`, 'The first two pours set the sweetness.', 0, 45),
        s('Second pour', `Pour to 120${nb}g`, 'Less here for sweeter, more for brighter.', 45, 90),
        s('Third pour', `Pour to 180${nb}g`, 'The last three set the strength.', 90, 135),
        s('Fourth pour', `Pour to 240${nb}g`, 'Same size as the third.', 135, 180),
        s('Fifth pour', `Pour to 300${nb}g`, 'Then let it all drain.', 180, 210),
        s('Drawdown', 'Let it draw down', 'Done around 3:50.', 210, 230),
      ],
    },
    {
      id: 'v60-hoffmann',
      methodId: 'v60',
      name: 'One cup',
      credit: 'James Hoffmann',
      dose: 15,
      water: 250,
      grind: 21,
      steps: [
        s('Bloom', `Pour to 50${nb}g`, 'Swirl to wet everything.', 0, 45),
        s('First pour', `Pour to 150${nb}g`, 'Firm and steady, to 60%.', 45, 75),
        s('Second pour', `Pour to 250${nb}g`, 'Gentler, to the top.', 75, 105),
        s('Swirl', 'Swirl gently', 'Flattens the bed.', 105, 115),
        s('Drawdown', 'Let it draw down', 'Aim for 3:00.', 115, 180),
      ],
    },
    {
      id: 'aero-inverted',
      methodId: 'aero',
      name: 'Inverted',
      credit: 'James Hoffmann',
      dose: 11,
      water: 200,
      grind: 16,
      steps: [
        s('Pour', `Pour to 200${nb}g`, 'Upside down, all the water at once.', 0, 15),
        s('Steep', 'Let it steep', 'Cap on with the filter.', 15, 120),
        s('Flip', 'Flip it over', 'Onto the cup, carefully.', 120, 130),
        s('Press', 'Press slowly', 'About 30 seconds.', 130, 160),
      ],
    },
  );
}

let version = 0;
const listeners = new Set<() => void>();
function emit() {
  version++;
  listeners.forEach((l) => l());
}

export const useRecipesVersion = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => version,
    () => version,
  );

/** A method's recipes, the standard first. Brewers added in the app get theirs on first read. */
export function recipesOf(m: Method): NamedRecipe[] {
  seed();
  if (!standard[m.id]) {
    const id = `${m.id}-everyday`;
    recipes.push({ id, methodId: m.id, name: 'Everyday', dose: m.dose, water: m.water, grind: m.grind, steps: m.steps });
    standard[m.id] = id;
  }
  const own = recipes.filter((r) => r.methodId === m.id);
  return [...own.filter((r) => r.id === standard[m.id]), ...own.filter((r) => r.id !== standard[m.id])];
}

export const recipeById = (id: string) => {
  seed();
  return recipes.find((r) => r.id === id);
};

export const isStandard = (r: NamedRecipe) => standard[r.methodId] === r.id;

/** The method carries its standard's numbers, so everything that reads `Method` follows. */
function syncMethod(r: NamedRecipe) {
  if (isStandard(r)) updateMethod(r.methodId, { dose: r.dose, water: r.water, grind: r.grind, steps: r.steps });
}

export function saveRecipe(r: NamedRecipe) {
  seed();
  const i = recipes.findIndex((x) => x.id === r.id);
  if (i < 0) recipes.push(r);
  else recipes[i] = r;
  syncMethod(r);
  emit();
}

export function makeStandard(r: NamedRecipe) {
  standard[r.methodId] = r.id;
  syncMethod(r);
  emit();
}

/** Removes a recipe. The standard can't go: make another one standard first. */
export function removeRecipe(r: NamedRecipe) {
  if (isStandard(r)) return;
  const i = recipes.findIndex((x) => x.id === r.id);
  if (i >= 0) recipes.splice(i, 1);
  emit();
}

const newId = (methodId: string) => `${methodId}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;

/** A fresh recipe for this method, starting from its standard. */
export function blankRecipe(m: Method): NamedRecipe {
  const base = recipesOf(m)[0]!;
  return { ...base, id: newId(m.id), name: '', credit: undefined };
}

/** Recipes on other brewers of the same type, which can be copied here. */
export function copyable(m: Method): { method: Method; recipe: NamedRecipe }[] {
  const t = typeOf(m);
  return methods
    .filter((o) => o.id !== m.id && typeOf(o) === t)
    .flatMap((o) => recipesOf(o).map((recipe) => ({ method: o, recipe })));
}

/** Copies a recipe onto this brewer. The copy is its own: changing one leaves the other. */
export function copyRecipe(from: NamedRecipe, to: Method): NamedRecipe {
  const fromMethod = methods.find((x) => x.id === from.methodId);
  const r: NamedRecipe = {
    ...from,
    id: newId(to.id),
    methodId: to.id,
    credit: from.credit ?? (fromMethod ? `copied from ${fromMethod.name}` : undefined),
  };
  saveRecipe(r);
  return r;
}
