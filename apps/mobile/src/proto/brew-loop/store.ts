// PROTO:brew-loop — the brew in progress, plans for the next brew, and saving. Delete with src/proto.
// In memory like the rest of the sample data. Promoting a direction moves the parts it needs into src/data.
import { useSyncExternalStore } from 'react';

import type { Acidity, Body } from '@/data/advice';
import { grams, sortBags } from '@/data/format';
import { entries, type Entry } from '@/data/journal';
import { bagById, methodById, openBags, setLeft, type Bag, type Brew, type Method } from '@/data/sample';

// --- a tiny store --------------------------------------------------------

let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};
/** Re-renders when anything in the brew loop changes. */
export const useLoop = () =>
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

// --- recipes -------------------------------------------------------------

export type Recipe = { dose: number; water: number; grind: number };
export type Source = 'usual' | 'best' | 'last' | 'plan';

export type RecipeOption = {
  source: Source;
  recipe: Recipe;
  /** "Your usual", "Best brew", "Last brew", "Planned". */
  title: string;
  /** "No. 7 · ★ 4.5 · balanced and sweet". */
  why: string;
};

export type Plan = Recipe & { why: string };
const plans = new Map<string, Plan>();
const planKey = (bagId: string | undefined, methodId: string) => `${bagId ?? '-'}|${methodId}`;

export const planFor = (bagId: string | undefined, methodId: string) => plans.get(planKey(bagId, methodId));
export function setPlan(bagId: string | undefined, methodId: string, plan: Plan | undefined) {
  if (plan) plans.set(planKey(bagId, methodId), plan);
  else plans.delete(planKey(bagId, methodId));
  emit();
}

export const usualOf = (m: Method): Recipe => ({ dose: m.dose, water: m.water, grind: m.grind });

export const score = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1));

/** The brews of this bag made on this method, oldest first. */
export const brewsOn = (bag: Bag | undefined, m: Method) => (bag ? bag.brews.filter((b) => b.method === m.id) : []);

/** What a brew can start from: the plan, the usual, this bag's best and last brews. */
export function recipeOptions(m: Method, bag: Bag | undefined): RecipeOption[] {
  const out: RecipeOption[] = [];
  const plan = planFor(bag?.id, m.id);
  if (plan) out.push({ source: 'plan', recipe: plan, title: 'Planned', why: plan.why });
  out.push({ source: 'usual', recipe: usualOf(m), title: 'Your usual', why: `${m.name}’s standard recipe` });
  const on = brewsOn(bag, m);
  const best = on.reduce<Brew | undefined>((b, x) => (!b || x.rating >= b.rating ? x : b), undefined);
  const last = on.at(-1);
  if (best) out.push({ source: 'best', recipe: { ...usualOf(m), grind: best.grind }, title: 'Best brew', why: `No. ${best.n} · ★ ${score(best.rating)} · ${best.taste}` });
  if (last && last !== best)
    out.push({ source: 'last', recipe: { ...usualOf(m), grind: last.grind }, title: 'Last brew', why: `No. ${last.n} · ★ ${score(last.rating)} · ${last.taste}` });
  return out;
}

/** "15 g · 250 g · grind 22", or "18 g → 36 g · grind 6" for espresso. */
export const recipeLine = (m: Method, r: Recipe) =>
  `${m.kind === 'espresso' ? `${grams(r.dose)} → ${grams(r.water)}` : `${grams(r.dose)} · ${grams(r.water)}`} · grind ${r.grind}`;

/** The bag a brew on this method most likely uses: one usually brewed this way, else the freshest. */
export function likelyBag(m: Method): Bag | undefined {
  const sorted = sortBags(openBags);
  return sorted.find((b) => b.usual === m.id) ?? sorted[0];
}

// --- the brew in progress ------------------------------------------------

export type Current = { methodId: string; bagId?: string; source: Source; recipe: Recipe };
let current: Current | undefined;

export const getCurrent = () => current;

/** Starts a fresh brew on this method with the likely bag and its best default (the plan, else the usual). */
export function beginBrew(m: Method): Current {
  const bag = likelyBag(m);
  const first = recipeOptions(m, bag)[0]!;
  current = { methodId: m.id, bagId: bag?.id, source: first.source, recipe: first.recipe };
  emit();
  return current;
}

/** Picks a bag; the recipe follows it unless one was picked by hand. */
export function chooseBag(bagId: string | undefined, keepRecipe = false) {
  if (!current) return;
  const m = methodById(current.methodId)!;
  if (keepRecipe) current = { ...current, bagId };
  else {
    const first = recipeOptions(m, bagId ? bagById(bagId) : undefined)[0]!;
    current = { ...current, bagId, source: first.source, recipe: first.recipe };
  }
  emit();
}

export function chooseRecipe(o: RecipeOption) {
  if (!current) return;
  current = { ...current, source: o.source, recipe: o.recipe };
  emit();
}

// --- tasting and the next brew -------------------------------------------

/** "sour and thin", "balanced", "bitter and heavy". */
export function tasteWords(a: Acidity, b: Body) {
  const body = b === 'weak' ? 'thin' : b === 'strong' ? 'heavy' : '';
  return body ? `${a} and ${body}` : a === 'balanced' ? 'balanced' : a;
}

export type Change = {
  what: 'grind' | 'dose' | 'water' | 'keep';
  from: number;
  to: number;
  /** The whole advice, as a sentence. */
  sentence: string;
  /** "Grind 22 → 20". */
  short: string;
  /** The recipe for next time. */
  next: Recipe;
};

/**
 * One change for the next brew, from how this one tasted. Lower grind numbers are finer.
 * Only one thing moves at a time, so the next taste says whether it worked.
 */
export function suggest(m: Method, r: Recipe, a: Acidity, b: Body): Change {
  const g = r.grind;
  const grind = (to: number, why: string): Change => ({
    what: 'grind',
    from: g,
    to,
    sentence: `${why} Grind ${Math.abs(to - g) === 1 ? 'one click' : 'two clicks'} ${to < g ? 'finer' : 'coarser'}: ${to}.`,
    short: `Grind ${g} → ${to}`,
    next: { ...r, grind: to },
  });
  switch (`${a}|${b}` as const) {
    case 'sour|weak':
      return grind(g - 2, 'Sour and thin means the water didn’t get enough out.');
    case 'sour|right':
      return grind(g - 1, 'A touch under-extracted.');
    case 'sour|strong':
      return grind(g - 1, 'Sour but heavy: extract more, not more coffee.');
    case 'bitter|weak':
      return grind(g + 1, 'Bitter and thin: it ran too long through too fine a bed.');
    case 'bitter|right':
      return grind(g + 1, 'Slightly over-extracted.');
    case 'bitter|strong':
      return grind(g + 2, 'Over-extracted.');
    case 'balanced|weak':
      return {
        what: 'dose',
        from: r.dose,
        to: r.dose + 1,
        sentence: `Balanced but thin. Keep the grind and add a gram: ${grams(r.dose + 1)}.`,
        short: `Dose ${grams(r.dose)} → ${grams(r.dose + 1)}`,
        next: { ...r, dose: r.dose + 1 },
      };
    case 'balanced|strong':
      return {
        what: 'water',
        from: r.water,
        to: r.water + 20,
        sentence: `Balanced but heavy. Stretch it with ${grams(20)} more water.`,
        short: `Water ${grams(r.water)} → ${grams(r.water + 20)}`,
        next: { ...r, water: r.water + 20 },
      };
    default:
      return {
        what: 'keep',
        from: g,
        to: g,
        sentence: 'That’s the one. Keep everything as it was.',
        short: `Keep grind ${g}`,
        next: r,
      };
  }
}

/** Makes this recipe the method's standard one. Returns undo. */
export function makeUsual(m: Method, r: Recipe) {
  const before = usualOf(m);
  m.dose = r.dose;
  m.water = r.water;
  m.grind = r.grind;
  emit();
  return () => {
    m.dose = before.dose;
    m.water = before.water;
    m.grind = before.grind;
    emit();
  };
}

// --- saving ----------------------------------------------------------------

export type Saved = {
  entry: Entry;
  bag?: Bag;
  /** Grams before and after the dose came off. */
  leftBefore?: number;
  leftAfter?: number;
  /** The brew's number on its bag, when it was rated and counted. */
  n?: number;
  undo: () => void;
};

let lastSaved: { saved: Saved; at: number; seen: boolean } | undefined;

/** The save Home should confirm, once. */
export function takeFreshSave() {
  if (!lastSaved || lastSaved.seen || Date.now() - lastSaved.at > 15000) return undefined;
  lastSaved.seen = true;
  return lastSaved.saved;
}

export function saveBrew(input: {
  method: Method;
  bagId?: string;
  recipe: Recipe;
  seconds?: number;
  rating: number | null;
  acidity: Acidity | null;
  body: Body | null;
  note: string;
}): Saved {
  const { method, recipe, rating, acidity, body } = input;
  const bag = input.bagId ? bagById(input.bagId) : undefined;
  const cap = <T extends string>(s: T | null) => (s ? ((s[0]!.toUpperCase() + s.slice(1)) as Capitalize<T>) : undefined);
  const entry: Entry = {
    id: `p${Date.now()}`,
    at: new Date(),
    method,
    bag,
    rating: rating ?? undefined,
    grind: recipe.grind,
    seconds: input.seconds ?? method.steps.at(-1)?.end ?? 0,
    acidity: cap(acidity),
    body: cap(body),
    note: input.note.trim() || undefined,
  };
  entries.unshift(entry);

  let brew: Brew | undefined;
  const leftBefore = bag?.left;
  if (bag) {
    if (rating) {
      brew = {
        n: bag.brews.length + 1,
        method: method.id,
        grind: recipe.grind,
        temp: 94,
        rating,
        taste: acidity && body ? tasteWords(acidity, body) : 'no notes',
      };
      bag.brews.push(brew);
    }
    setLeft(bag.id, bag.left - recipe.dose);
  }
  const after = bag ? bagById(bag.id) : undefined;
  const saved: Saved = {
    entry,
    bag: after ?? bag,
    leftBefore,
    leftAfter: after?.left,
    n: brew?.n,
    undo: () => {
      const i = entries.indexOf(entry);
      if (i >= 0) entries.splice(i, 1);
      const b = bag ? bagById(bag.id) : undefined;
      if (b && brew) {
        const j = b.brews.indexOf(brew);
        if (j >= 0) b.brews.splice(j, 1);
      }
      if (b && leftBefore !== undefined) setLeft(b.id, leftBefore);
      if (lastSaved?.saved === saved) lastSaved = undefined;
      emit();
    },
  };
  lastSaved = { saved, at: Date.now(), seen: false };
  emit();
  return saved;
}

/** "about 8 more V60s", "one more V60", "not quite another V60". */
export function brewsLeftWords(bag: Bag) {
  const m = methodById(bag.usual);
  const dose = m?.dose ?? 15;
  const n = Math.floor(bag.left / dose);
  const name = m?.name ?? 'brew';
  const plural = /(s|sh|ch|x)$/.test(name) ? `${name}es` : `${name}s`;
  return n === 0 ? `not quite another ${name}` : n === 1 ? `one more ${name}` : `about ${n} more ${plural}`;
}
