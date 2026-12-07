import type { BoldTone, TextureId } from '@dialed/native-ui';

import { BagReader, type BagLabelResult } from '../../modules/bag-reader';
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
  /** Producer, variety, process, altitude: only from a scan for now. */
  facts?: Bag['facts'];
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
    facts: d.facts ?? {},
    brews: [],
  };
}

/** What photos of a bag's labels say, field by field. */
export type LabelReading = Partial<Omit<Draft, 'usual'>> & {
  /** True when label reading couldn't run here: the values are a fixed sample, not from the photos. */
  sample: boolean;
  /** Proof of concept: what the on-device reader saw, to judge how well it works. */
  device?: BagLabelResult;
};

/** The fields a reading can fill, without the extras. */
export function readingFields({ sample: _, device: __, ...fields }: LabelReading): Partial<Draft> {
  return fields;
}

/** Whether the on-device reader is in this build (a dev build on iOS, not Expo Go). */
export const canReadOnDevice = () => BagReader !== undefined;

/**
 * Reads the bag's labels from its photos, on the phone: Vision reads the text,
 * then Apple's on-device model picks out the fields (modules/bag-reader).
 * Where that isn't in the build (Expo Go, Android, web) it answers with a
 * fixed sample so the form can show what a reading fills in, and says so.
 */
export async function readLabels(photos: string[]): Promise<LabelReading> {
  if (BagReader) {
    const device = await BagReader.readLabels(photos);
    return { ...fromDevice(device), sample: false, device };
  }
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

/** The draft fields a device reading fills in. Anything it didn't find stays as it was. */
function fromDevice(r: BagLabelResult): Partial<Draft> {
  const f = r.fields;
  if (!f) return {};
  const out: Partial<Draft> = {};
  if (f.roaster) out.roaster = f.roaster;
  if (f.name) out.name = f.name;
  if (f.origin) out.origin = f.origin;
  if (f.tastingNotes?.length) out.notes = f.tastingNotes.join(', ');
  if (f.weightGrams && f.weightGrams >= 50 && f.weightGrams <= 5000) out.weight = Math.round(f.weightGrams);
  const days = daysSince(f.roastDate);
  if (days !== undefined) out.roastedDaysAgo = days;
  const facts: NonNullable<Draft['facts']> = {};
  if (f.producer) facts.producer = f.producer;
  if (f.varieties?.length) facts.variety = f.varieties.join(', ');
  if (f.process) facts.process = f.process;
  if (f.altitude) facts.altitude = f.altitude;
  if (Object.keys(facts).length) out.facts = facts;
  return out;
}

/** Whole days from a YYYY-MM-DD roast date to today, if it's a plausible one (not in the future, under a year). */
function daysSince(iso: string | undefined) {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return undefined;
  const roasted = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - roasted.getTime()) / DAY);
  return days >= 0 && days <= 365 ? days : undefined;
}
