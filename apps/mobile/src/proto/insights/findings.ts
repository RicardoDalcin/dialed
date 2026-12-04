// PROTO:insights — what the log says you rate highest, worked out from the sample journal.
// Delete with src/proto. A group needs 3 rated brews before it's ranked, so one lucky cup
// can't top a list.
import { finishedBags } from '@/data/beans';
import { entries, type Entry } from '@/data/journal';

const DAY = 24 * 60 * 60 * 1000;
export const MIN = 3;

export type Group = { label: string; avg: number; n: number; brews: Entry[] };

export type Finding = {
  key: 'roast' | 'roaster' | 'origin' | 'grind' | 'method' | 'process';
  /** Kicker and chip name: "Roast age". */
  name: string;
  /** How the Ask version phrases it. */
  question: string;
  /** The answer as one sentence. */
  sentence: string;
  /** Ranked best first; groups under MIN brews come last and are marked. */
  groups: Group[];
};

const rated = entries.filter((e) => e.rating !== undefined && e.bag);
const round = (n: number) => Math.round(n * 10) / 10;
export const fmt = (n: number) => n.toFixed(1);

function group(key: (e: Entry) => string | undefined, extra: { label: string; avg: number; n: number }[] = []): Group[] {
  const m = new Map<string, { sum: number; n: number; brews: Entry[] }>();
  for (const e of rated) {
    const k = key(e);
    if (!k) continue;
    const g = m.get(k) ?? { sum: 0, n: 0, brews: [] };
    g.sum += e.rating!;
    g.n += 1;
    g.brews.push(e);
    m.set(k, g);
  }
  // Finished bags count with their own averages and brew counts.
  for (const x of extra) {
    const g = m.get(x.label) ?? { sum: 0, n: 0, brews: [] };
    g.sum += x.avg * x.n;
    g.n += x.n;
    m.set(x.label, g);
  }
  return [...m.entries()]
    .map(([label, g]) => ({ label, avg: round(g.sum / g.n), n: g.n, brews: g.brews.sort((a, b) => b.rating! - a.rating!) }))
    .sort((a, b) => Number(b.n >= MIN) - Number(a.n >= MIN) || b.avg - a.avg || b.n - a.n);
}

const country = (origin: string) => origin.split(', ').at(-1)!;

function ageBucket(e: Entry) {
  const d = Math.floor((e.at.getTime() - e.bag!.roasted.getTime()) / DAY);
  if (d < 0) return undefined;
  return d < 10 ? 'Under 10 days' : d < 20 ? '10–19 days' : d < 30 ? '20–29 days' : '30 days or more';
}

function processOf(e: Entry) {
  const p = e.bag!.facts.process?.toLowerCase();
  if (!p) return undefined;
  return p.includes('natural') ? 'Natural' : p.includes('washed') ? 'Washed' : 'Other';
}

function grindOf(e: Entry) {
  const off = e.grind - e.method.grind;
  return Math.abs(off) <= 1 ? 'On your usual grind' : off < 0 ? 'Finer than usual' : 'Coarser than usual';
}

const finished = (k: 'roaster' | 'origin') =>
  finishedBags.filter((b) => b.average !== undefined).map((b) => ({ label: k === 'roaster' ? b.roaster : country(b.origin), avg: b.average!, n: b.brews }));

const top = (gs: Group[]) => gs.find((g) => g.n >= MIN);
const second = (gs: Group[]) => gs.filter((g) => g.n >= MIN)[1];

function build(): Finding[] {
  const roast = group(ageBucket);
  const roaster = group((e) => e.bag!.roaster, finished('roaster'));
  const origin = group((e) => country(e.bag!.origin), finished('origin'));
  const grind = group(grindOf);
  const method = group((e) => e.method.name);
  const process = group(processOf);

  const say = (gs: Group[], f: (t: Group, s?: Group) => string) => {
    const t = top(gs);
    return t ? f(t, second(gs)) : `Not enough brews yet. Each needs ${MIN} rated cups.`;
  };

  return [
    {
      key: 'roast',
      name: 'Roast age',
      question: 'When are my beans at their best?',
      sentence: say(roast, (t, s) => `Your best cups come ${t.label.toLowerCase()} off roast: ${fmt(t.avg)} on average${s ? `, against ${fmt(s.avg)} at ${s.label.toLowerCase()}` : ''}.`),
      groups: roast,
    },
    {
      key: 'grind',
      name: 'Grind',
      question: 'Is my usual grind right?',
      sentence: say(grind, (t, s) =>
        t.label === 'On your usual grind'
          ? `Your usual grind is right. Within one step of it you average ${fmt(t.avg)}${s ? `; ${s.label.toLowerCase()}, ${fmt(s.avg)}` : ''}.`
          : `You do better ${t.label.toLowerCase()}: ${fmt(t.avg)} on average. Time to move the usual?`,
      ),
      groups: grind,
    },
    {
      key: 'roaster',
      name: 'Roaster',
      question: 'Which roaster do I like best?',
      sentence: say(roaster, (t) => `${t.label} is your best roaster so far: ${fmt(t.avg)} over ${t.n} brews.`),
      groups: roaster,
    },
    {
      key: 'origin',
      name: 'Origin',
      question: 'Which origin suits me?',
      sentence: say(origin, (t, s) => `Coffees from ${t.label} average ${fmt(t.avg)}${s ? `, ahead of ${s.label} at ${fmt(s.avg)}` : ''}.`),
      groups: origin,
    },
    {
      key: 'process',
      name: 'Process',
      question: 'Washed or natural?',
      sentence: say(process, (t, s) => `${t.label} coffees win for you: ${fmt(t.avg)}${s ? ` to ${fmt(s.avg)} for ${s.label.toLowerCase()}` : ''}.`),
      groups: process,
    },
    {
      key: 'method',
      name: 'Method',
      question: 'Which brewer suits me?',
      sentence: say(method, (t) => `The ${t.label} is where you do best: ${fmt(t.avg)} over ${t.n} brews.`),
      groups: method,
    },
  ];
}

export const findings = build();
export const ratedCount = rated.length;
export const finishedCount = finishedBags.length;
