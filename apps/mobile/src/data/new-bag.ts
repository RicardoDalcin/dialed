import type { BoldTone, TextureId } from '@dialed/native-ui';

import { finishedBags } from './beans';
import { methods, openBags, type Bag } from './sample';

/** A bag being added, as typed. */
export type Draft = {
  roaster: string;
  name: string;
  origin: string;
  /** Days between the roast and today. */
  roastedDaysAgo: number;
  weight: number;
  usual: string;
  /** Comma separated, as typed. */
  notes: string;
};

export const emptyDraft: Draft = {
  roaster: '',
  name: '',
  origin: '',
  roastedDaysAgo: 3,
  weight: 250,
  usual: methods[0]!.id,
  notes: '',
};

/** Roasters you've bought from, most recent first, each once. */
export const knownRoasters = () => Array.from(new Set([...openBags.map((b) => b.roaster), ...finishedBags.map((b) => b.roaster)]));

const looks: { tone: BoldTone; texture: TextureId }[] = [
  { tone: 'green', texture: 'm-bag-0' },
  { tone: 'blue', texture: 'm-bag-1' },
  { tone: 'orange', texture: 'm-bag-2' },
];

/** The card look for the next bag: each new bag takes the next tone in turn. */
export const nextLook = () => looks[openBags.length % looks.length]!;

// Words that describe how it was processed or which lot it is, not what you'd call it.
const processWords = /^(washed|natural|honey|anaerobic|double|thermal|shock|carbonic|maceration|lot|decaf|aa|ab)$/i;

/**
 * What you'd say out loud: the full name when it's short, else the part before
 * any comma without process words and variety codes ("SL28/SL34"), cut to its
 * last two words if still long.
 */
export function shortName(name: string) {
  const n = name.trim();
  if (n.length <= 22) return n;
  const head = n
    .split(/[,(]/)[0]!
    .trim()
    .split(/\s+/)
    .filter((w) => !processWords.test(w) && !/[\d/]/.test(w));
  const kept = head.join(' ');
  return kept.length <= 22 ? kept : head.slice(-2).join(' ');
}

/** What still has to be filled in before the bag can be added. */
export const missing = (d: Draft) => ({
  roaster: d.roaster.trim() ? undefined : 'Add who roasted it.',
  name: d.name.trim() ? undefined : 'Add the name on the bag.',
});

const DAY = 24 * 60 * 60 * 1000;

/** The bag a finished draft becomes. */
export function bagFromDraft(d: Draft, look = nextLook()): Bag {
  const slug = d.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 30);
  return {
    id: `${slug}-${Date.now().toString(36)}`,
    roaster: d.roaster.trim(),
    name: d.name.trim(),
    short: shortName(d.name),
    origin: d.origin.trim(),
    roasted: new Date(Date.now() - d.roastedDaysAgo * DAY),
    left: d.weight,
    weight: d.weight,
    ...look,
    usual: d.usual,
    notes: d.notes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    facts: {},
    brews: [],
  };
}

/** What photos of a bag's labels say, field by field. */
export type LabelReading = Partial<Omit<Draft, 'usual'>> & {
  /** True while label reading isn't built: the values are a fixed sample, not from the photos. */
  sample: boolean;
};

/**
 * Reads the bag's labels from its photos. Not built yet: it answers with a
 * fixed sample so the form can show what a reading fills in, and says so.
 * Real reading replaces the body; the screen already handles the shape.
 */
export async function readLabels(photos: string[]): Promise<LabelReading> {
  await new Promise((r) => setTimeout(r, photos.length > 1 ? 1600 : 1200));
  return {
    sample: true,
    roaster: 'Sey Coffee',
    name: 'Karogoto AA Washed SL28/SL34',
    origin: 'Nyeri, Kenya',
    roastedDaysAgo: 6,
    weight: 250,
    notes: 'Blackcurrant, rhubarb, cane sugar',
  };
}
