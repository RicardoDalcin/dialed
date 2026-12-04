// Sample brew history until there's a real store. Deliberately awkward: a month
// of brews, some never rated, one with no bag, a long note, the 50-character
// Pink Bourbon name. Generated from a fixed seed, so it's the same every launch.
import { methods, openBags, type Bag, type Method } from '@/data/sample';

export type Entry = {
  id: string;
  at: Date;
  method: Method;
  /** Missing when the brew was never linked to a bag. */
  bag?: Bag;
  /** Missing when the person tapped "Later". */
  rating?: number;
  grind: number;
  seconds: number;
  acidity?: 'Sour' | 'Balanced' | 'Bitter';
  body?: 'Weak' | 'Right' | 'Strong';
  note?: string;
};

// A small seeded random generator, so the history is the same every launch.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const notes = [
  'Tried the Melodrip for the second pour. Cleaner cup, but it lost some of the sweetness. Next time keep the kettle lower and pour slower through the swirl.',
  'New filter papers.',
  'Water from the office tap, not the filter jug.',
  'Way better once it cooled.',
  'Stalled at the end, drawdown ran to 3:40.',
];

const byId = (id: string) => methods.find((m) => m.id === id)!;

function build(): Entry[] {
  const r = rng(7);
  const out: Entry[] = [];
  const now = new Date();
  let n = 0;
  for (let day = 0; day < 31; day++) {
    // Most days one brew, some two, a few none.
    const count = r() < 0.15 ? 0 : r() < 0.3 ? 2 : 1;
    for (let k = 0; k < count; k++) {
      const at = new Date(now);
      at.setDate(now.getDate() - day);
      at.setHours(k === 0 ? 7 + Math.floor(r() * 2) : 14 + Math.floor(r() * 3), Math.floor(r() * 60), 0, 0);
      if (at > now) at.setDate(at.getDate() - 1);
      // Older bags were drunk earlier in the month.
      const bag = day > 20 ? openBags[2] : day > 9 ? (r() < 0.5 ? openBags[0] : openBags[1]) : r() < 0.7 ? openBags[0] : openBags[1];
      const method = bag!.id === 'gatomboya' && r() < 0.2 ? byId('espresso') : byId(bag!.usual);
      const base = method.grind;
      const grind = base + Math.round((r() - 0.5) * 6);
      const off = Math.abs(grind - base);
      const rating = Math.max(1.5, Math.min(5, Math.round((4.6 - off * 0.45 + (r() - 0.5)) * 2) / 2));
      const id = `b${n++}`;
      out.push({
        id,
        at,
        method,
        bag,
        rating: r() < 0.1 ? undefined : rating,
        grind,
        seconds: method.steps.at(-1)!.end + Math.round((r() - 0.4) * 30),
        acidity: grind > base + 1 ? 'Sour' : grind < base - 1 ? 'Bitter' : 'Balanced',
        body: r() < 0.25 ? 'Weak' : r() < 0.85 ? 'Right' : 'Strong',
        note: r() < 0.2 ? notes[1 + Math.floor(r() * (notes.length - 1))] : undefined,
      });
    }
  }
  // This morning's V60 that was never linked to a bag (the one Home asks about).
  const unlinked = new Date(now);
  unlinked.setHours(7, 42, 0, 0);
  if (unlinked > now) unlinked.setDate(unlinked.getDate() - 1);
  out.push({ id: 'unlinked', at: unlinked, method: byId('v60'), grind: 22, seconds: 184 });
  // The long note always lands on a recent brew, so it's on screen.
  const recent = out.find((e) => e.bag && e.rating);
  if (recent) recent.note = notes[0];
  return out.sort((a, b) => b.at.getTime() - a.at.getTime());
}

export const entries = build();

export const entryById = (id: string) => entries.find((e) => e.id === id);

/** Links a brew that was never linked to a bag, so the Log shows it too. */
export function linkBag(e: Entry, b: Bag) {
  e.bag = b;
}

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** "Today", "Yesterday", "Fri 28 Nov". */
export function dayLabel(d: Date, now = new Date()) {
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (dayKey(d) === dayKey(now)) return 'Today';
  if (dayKey(d) === dayKey(y)) return 'Yesterday';
  return `${weekdays[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

export const time = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

/** "4.5", "4". */
export const score = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1));
