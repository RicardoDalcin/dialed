// The brew in progress, the plan for the next brew, and saving a brew. In memory
// like the rest of the sample data, until there's a real store.
import { useSyncExternalStore } from 'react';

import { grams, sortBags } from './format';
import { entries, score, type Entry } from './journal';
import { tasteWords, type Acidity, type Body, type Recipe } from './advice';
import { bagById, openBags, setLeft, type Bag, type Brew, type Method } from './sample';

let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};

/** Re-renders when the brew in progress, a plan or a saved brew changes. */
export const useBrewState = () =>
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

export type Source = 'usual' | 'best' | 'last' | 'plan';

export type RecipeOption = {
  source: Source;
  recipe: Recipe;
  /** "Your usual", "Best brew", "Last brew", "Planned". */
  title: string;
  /** "No. 7 · ★ 4.5 · balanced and sweet". */
  why: string;
};

/** A change saved after tasting, waiting for the next brew of that bag on that method. */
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

/** What a brew can start from: the plan, the usual, and this bag's best and last brews. */
export function recipeOptions(m: Method, bag: Bag | undefined): RecipeOption[] {
  const out: RecipeOption[] = [];
  const plan = planFor(bag?.id, m.id);
  if (plan) out.push({ source: 'plan', recipe: plan, title: 'Planned', why: plan.why });
  out.push({ source: 'usual', recipe: usualOf(m), title: 'Your usual', why: `${m.name}’s standard recipe` });
  const on = bag ? bag.brews.filter((b) => b.method === m.id) : [];
  const best = on.reduce<Brew | undefined>((b, x) => (!b || x.rating >= b.rating ? x : b), undefined);
  const last = on.at(-1);
  if (best)
    out.push({
      source: 'best',
      recipe: { ...usualOf(m), grind: best.grind },
      title: 'Best brew',
      why: `No. ${best.n} · ★ ${score(best.rating)} · ${best.taste}`,
    });
  if (last && last !== best)
    out.push({
      source: 'last',
      recipe: { ...usualOf(m), grind: last.grind },
      title: 'Last brew',
      why: `No. ${last.n} · ★ ${score(last.rating)} · ${last.taste}`,
    });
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

/** Makes this recipe the method's standard one. Returns undo. */
export function makeUsual(m: Method, r: Recipe) {
  const before = usualOf(m);
  Object.assign(m, r);
  emit();
  return () => {
    Object.assign(m, before);
    emit();
  };
}

// --- the brew in progress ------------------------------------------------

export type CurrentBrew = { methodId: string; bagId?: string; source: Source; recipe: Recipe };
let current: CurrentBrew | undefined;

export const currentBrew = () => current;

/**
 * Starts a fresh brew on this method with the likely bag, from its plan if it
 * has one, else the usual. Called while the timer first renders, so it tells
 * no one: nothing else is showing the brew yet.
 */
export function beginBrew(m: Method): CurrentBrew {
  const bag = likelyBag(m);
  const first = recipeOptions(m, bag)[0]!;
  current = { methodId: m.id, bagId: bag?.id, source: first.source, recipe: first.recipe };
  return current;
}

/** Picks the bag. The recipe follows it, unless the brew has already been made (`keepRecipe`). */
export function chooseBag(m: Method, bagId: string | undefined, keepRecipe = false) {
  if (!current) return;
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

// --- saving ----------------------------------------------------------------

export type Saved = {
  entry: Entry;
  bag?: Bag;
  /** Grams left once the dose came off. */
  leftAfter?: number;
  undo: () => void;
};

let lastSaved: { saved: Saved; at: number; seen: boolean } | undefined;

/** The save Home confirms, once, if it's recent. */
export function takeFreshSave() {
  if (!lastSaved || lastSaved.seen || Date.now() - lastSaved.at > 15000) return undefined;
  lastSaved.seen = true;
  return lastSaved.saved;
}

/**
 * Logs the brew in the Journal and takes the dose off its bag. A rated brew
 * also joins the bag's brews, which feed the best brew and the grind chart.
 * A brew started from a plan uses the plan up. Returns undo for all of it.
 */
export function saveBrew(input: {
  method: Method;
  bagId?: string;
  recipe: Recipe;
  source?: Source;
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
    id: `s${Date.now()}`,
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
  const usedPlan = input.source === 'plan' ? planFor(bag?.id, method.id) : undefined;
  if (usedPlan) plans.delete(planKey(bag?.id, method.id));

  const saved: Saved = {
    entry,
    bag: bag ? (bagById(bag.id) ?? bag) : undefined,
    leftAfter: bag ? bagById(bag.id)?.left : undefined,
    undo: () => {
      const i = entries.indexOf(entry);
      if (i >= 0) entries.splice(i, 1);
      const b = bag ? bagById(bag.id) : undefined;
      if (b && brew) {
        const j = b.brews.indexOf(brew);
        if (j >= 0) b.brews.splice(j, 1);
      }
      if (b && leftBefore !== undefined) setLeft(b.id, leftBefore);
      if (usedPlan) plans.set(planKey(bag?.id, method.id), usedPlan);
      if (lastSaved?.saved === saved) lastSaved = undefined;
      emit();
    },
  };
  lastSaved = { saved, at: Date.now(), seen: false };
  emit();
  return saved;
}
