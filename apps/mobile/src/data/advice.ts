import { grams } from './format';
import type { Method } from './sample';

export type Acidity = 'sour' | 'balanced' | 'bitter';
export type Body = 'weak' | 'right' | 'strong';

/** What to change next time, from how the brew tasted. Numbers come from the method's usual recipe. */
export function advice(m: Method, acidity: Acidity, body: Body): string {
  const g = m.grind;
  const table: Record<`${Acidity}|${Body}`, string> = {
    'sour|weak': `Sour and thin usually means under-extracted. Grind two clicks finer: try ${g - 2}.`,
    'sour|right': 'A touch under-extracted. One click finer, or brew 2 °C hotter.',
    'sour|strong': `Sour but heavy: grind finer and drop the dose to ${grams(m.dose - 1)}.`,
    'balanced|weak': `Balanced but thin. Raise the dose to ${grams(m.dose + 1)} and keep the grind.`,
    'balanced|right': 'That’s the one. Save it as your standard recipe?',
    'balanced|strong': `Balanced but heavy. Stretch it with ${grams(20)} more water.`,
    'bitter|weak': 'Bitter and thin: go coarser, and add a gram of coffee.',
    'bitter|right': 'Slightly over-extracted. One click coarser next time.',
    'bitter|strong': `Over-extracted. Grind two clicks coarser: try ${g + 2}.`,
  };
  return table[`${acidity}|${body}`];
}
