import { grams } from './format';

export type Acidity = 'sour' | 'balanced' | 'bitter';
export type Body = 'weak' | 'right' | 'strong';

/** Dose and water in grams; grind on the grinder's scale, lower is finer. */
export type Recipe = { dose: number; water: number; grind: number };

/** "sour and thin", "balanced", "bitter and heavy". */
export function tasteWords(a: Acidity, b: Body) {
  const body = b === 'weak' ? 'thin' : b === 'strong' ? 'heavy' : '';
  return body ? `${a} and ${body}` : a;
}

export type Change = {
  what: 'grind' | 'dose' | 'water' | 'keep';
  /** The whole advice, as a sentence. */
  sentence: string;
  /** "Grind 22 → 20". */
  short: string;
  /** The recipe for next time. */
  next: Recipe;
};

/**
 * One change for the next brew, from how this one tasted. Only one thing moves
 * at a time, so the next taste says whether it worked.
 */
export function suggest(r: Recipe, a: Acidity, b: Body): Change {
  const g = r.grind;
  const grind = (to: number, why: string): Change => ({
    what: 'grind',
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
        sentence: `Balanced but thin. Keep the grind and add a gram: ${grams(r.dose + 1)}.`,
        short: `Dose ${grams(r.dose)} → ${grams(r.dose + 1)}`,
        next: { ...r, dose: r.dose + 1 },
      };
    case 'balanced|strong':
      return {
        what: 'water',
        sentence: `Balanced but heavy. Stretch it with ${grams(20)} more water.`,
        short: `Water ${grams(r.water)} → ${grams(r.water + 20)}`,
        next: { ...r, water: r.water + 20 },
      };
    default:
      return { what: 'keep', sentence: 'That’s the one. Keep everything as it was.', short: `Keep grind ${g}`, next: r };
  }
}
